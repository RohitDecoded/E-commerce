const express = require("express");
const router = express.Router();
const db = require("./db");

// ALLOWED ORDER STATUSES
const allowedStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

// PLACE ORDER
router.post("/place", (req, res) => {
    const { user_id, shipping_address, items } = req.body;

    if (
        !user_id ||
        !shipping_address ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            message: "User, address and order items are required"
        });
    }

    // Use a dedicated connection for the transaction.
    // This works when db.js exports a MySQL connection pool.
    const getConnection =
        typeof db.getConnection === "function"
            ? db.getConnection.bind(db)
            : (callback) => callback(null, db);

    getConnection((connectionError, connection) => {
        if (connectionError) {
            return res.status(500).json({
                message: "Database connection error",
                error: connectionError.message
            });
        }

        connection.beginTransaction((err) => {
            if (err) {
                if (connection !== db && connection.release) {
                    connection.release();
                }

                return res.status(500).json({
                    message: "Transaction error",
                    error: err.message
                });
            }

            let total = 0;
            let index = 0;
            const orderItems = [];

            function finishWithError(message, status = 400) {
                connection.rollback(() => {
                    if (connection !== db && connection.release) {
                        connection.release();
                    }

                    res.status(status).json({ message });
                });
            }

            function processNextItem() {
                if (index >= items.length) {
                    const orderSql = `
                        INSERT INTO Orders
                        (user_id, total_amount, shipping_address, status)
                        VALUES (?, ?, ?, ?)
                    `;

                    return connection.query(
                        orderSql,
                        [user_id, total, shipping_address, "Pending"],
                        (err, result) => {
                            if (err) {
                                return finishWithError(err.message, 500);
                            }

                            const orderId = result.insertId;

                            const values = orderItems.map((item) => [
                                orderId,
                                item.product_id,
                                item.quantity,
                                item.price
                            ]);

                            const itemSql = `
                                INSERT INTO Order_Items
                                (order_id, product_id, quantity, price)
                                VALUES ?
                            `;

                            connection.query(
                                itemSql,
                                [values],
                                (err) => {
                                    if (err) {
                                        return finishWithError(
                                            err.message,
                                            500
                                        );
                                    }

                                    connection.commit((err) => {
                                        if (err) {
                                            return finishWithError(
                                                err.message,
                                                500
                                            );
                                        }

                                        if (
                                            connection !== db &&
                                            connection.release
                                        ) {
                                            connection.release();
                                        }

                                        res.status(201).json({
                                            message: "Order placed successfully",
                                            orderId,
                                            total_amount: Number(
                                                total.toFixed(2)
                                            ),
                                            status: "Pending"
                                        });
                                    });
                                }
                            );
                        }
                    );
                }

                const item = items[index];
                const productId = Number(item.product_id);
                const quantity = Number(item.quantity);

                if (
                    !Number.isInteger(productId) ||
                    productId <= 0 ||
                    !Number.isInteger(quantity) ||
                    quantity <= 0
                ) {
                    return finishWithError(
                        "Invalid product ID or quantity"
                    );
                }

                const productSql = `
                    SELECT id, price, stock
                    FROM Products
                    WHERE id = ?
                    FOR UPDATE
                `;

                connection.query(
                    productSql,
                    [productId],
                    (err, result) => {
                        if (err) {
                            return finishWithError(err.message, 500);
                        }

                        if (result.length === 0) {
                            return finishWithError("Product not found");
                        }

                        const product = result[0];
                        const stock = Number(product.stock);
                        const price = Number(product.price);

                        if (stock < quantity) {
                            return finishWithError(
                                "Insufficient stock for product " +
                                product.id
                            );
                        }

                        if (!Number.isFinite(price) || price < 0) {
                            return finishWithError(
                                "Invalid product price",
                                500
                            );
                        }

                        total += price * quantity;

                        orderItems.push({
                            product_id: product.id,
                            quantity,
                            price
                        });

                        connection.query(
                            `UPDATE Products
                             SET stock = stock - ?
                             WHERE id = ? AND stock >= ?`,
                            [quantity, product.id, quantity],
                            (err, updateResult) => {
                                if (err) {
                                    return finishWithError(
                                        err.message,
                                        500
                                    );
                                }

                                if (updateResult.affectedRows === 0) {
                                    return finishWithError(
                                        "Insufficient stock"
                                    );
                                }

                                index++;
                                processNextItem();
                            }
                        );
                    }
                );
            }

            processNextItem();
        });
    });
});

// GET ALL ORDERS
router.get("/", (req, res) => {
    const sql = `
        SELECT
            Orders.id AS order_id,
            Orders.user_id,
            Users.name AS customer_name,
            Orders.total_amount,
            Orders.status,
            Orders.shipping_address,
            Orders.created_at
        FROM Orders
        LEFT JOIN Users ON Orders.user_id = Users.id
        ORDER BY Orders.id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching orders",
                error: err.message
            });
        }

        res.json(result);
    });
});

// GET SINGLE ORDER WITH ITEMS
router.get("/:id", (req, res) => {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            message: "Invalid order ID"
        });
    }

    const orderSql = `
        SELECT
            Orders.*,
            Users.name AS customer_name,
            Users.email AS customer_email
        FROM Orders
        LEFT JOIN Users ON Orders.user_id = Users.id
        WHERE Orders.id = ?
    `;

    db.query(orderSql, [orderId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching order",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const order = result[0];

        const itemsSql = `
            SELECT
                Order_Items.product_id,
                Products.name AS product_name,
                Order_Items.quantity,
                Order_Items.price
            FROM Order_Items
            LEFT JOIN Products
                ON Order_Items.product_id = Products.id
            WHERE Order_Items.order_id = ?
        `;

        db.query(itemsSql, [orderId], (err, items) => {
            if (err) {
                return res.status(500).json({
                    message: "Error fetching order items",
                    error: err.message
                });
            }

            order.items = items;
            res.json(order);
        });
    });
});

// UPDATE ORDER STATUS
router.patch("/:id/status", (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            message: "Invalid order ID"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid order status"
        });
    }

    const getConnection =
        typeof db.getConnection === "function"
            ? db.getConnection.bind(db)
            : (callback) => callback(null, db);

    getConnection((connectionError, connection) => {
        if (connectionError) {
            return res.status(500).json({
                message: connectionError.message
            });
        }

        connection.beginTransaction((err) => {
            if (err) {
                if (connection !== db && connection.release) {
                    connection.release();
                }

                return res.status(500).json({
                    message: err.message
                });
            }

            function fail(message, statusCode = 500) {
                connection.rollback(() => {
                    if (connection !== db && connection.release) {
                        connection.release();
                    }

                    res.status(statusCode).json({ message });
                });
            }

            connection.query(
                "SELECT id, status FROM Orders WHERE id = ? FOR UPDATE",
                [orderId],
                (err, orders) => {
                    if (err) return fail(err.message);

                    if (orders.length === 0) {
                        return fail("Order not found", 404);
                    }

                    const oldStatus = orders[0].status;

                    if (oldStatus === status) {
                        return fail("Order already has this status", 400);
                    }

                    if (
                        oldStatus === "Cancelled" ||
                        status === "Cancelled"
                    ) {
                        if (
                            oldStatus === "Cancelled" &&
                            status !== "Cancelled"
                        ) {
                            return fail(
                                "Cancelled orders cannot be reopened",
                                400
                            );
                        }

                        const itemsSql = `
                            SELECT product_id, quantity
                            FROM Order_Items
                            WHERE order_id = ?
                        `;

                        connection.query(
                            itemsSql,
                            [orderId],
                            (err, items) => {
                                if (err) return fail(err.message);

                                let index = 0;

                                function restoreNextItem() {
                                    if (index >= items.length) {
                                        updateStatus();
                                        return;
                                    }

                                    const item = items[index];

                                    connection.query(
                                        `UPDATE Products
                                         SET stock = stock + ?
                                         WHERE id = ?`,
                                        [
                                            item.quantity,
                                            item.product_id
                                        ],
                                        (err) => {
                                            if (err) {
                                                return fail(err.message);
                                            }

                                            index++;
                                            restoreNextItem();
                                        }
                                    );
                                }

                                restoreNextItem();
                            }
                        );
                    } else {
                        updateStatus();
                    }

                    function updateStatus() {
                        connection.query(
                            "UPDATE Orders SET status = ? WHERE id = ?",
                            [status, orderId],
                            (err) => {
                                if (err) return fail(err.message);

                                connection.commit((err) => {
                                    if (err) return fail(err.message);

                                    if (
                                        connection !== db &&
                                        connection.release
                                    ) {
                                        connection.release();
                                    }

                                    res.json({
                                        message: "Order status updated successfully",
                                        order_id: orderId,
                                        status
                                    });
                                });
                            }
                        );
                    }
                }
            );
        });
    });
});

module.exports = router;