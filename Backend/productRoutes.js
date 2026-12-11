const express = require("express");
const router = express.Router();
const db = require("./db");

// GET ALL PRODUCTS
router.get("/", (req, res) => {
    const { search, category_id, sort, page = 1, limit = 10 } = req.query;
    let sql = "SELECT * FROM Products WHERE 1=1";
    let values = [];

    if (search) {
        sql += " AND name LIKE ?";
        values.push("%" + search + "%");
    }

    if (category_id) {
        sql += " AND category_id = ?";
        values.push(category_id);
    }

    if (sort === "price_asc") sql += " ORDER BY price ASC";
    else if (sort === "price_desc") sql += " ORDER BY price DESC";
    else sql += " ORDER BY id ASC";

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    sql += " LIMIT ? OFFSET ?";
    values.push(limitNumber, (pageNumber - 1) * limitNumber);

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ message: "Error fetching products", error: err.message });
        res.json(result);
    });
});

// GET SINGLE PRODUCT
router.get("/:id", (req, res) => {
    const sql = `
        SELECT Products.*, Categories.name AS category_name
        FROM Products
        LEFT JOIN Categories
        ON Products.category_id = Categories.id
        WHERE Products.id = ?
    `;
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching product",
                error: err.message
            });
        }
        if (result.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        res.json(result[0]);
    });
});

// ADD PRODUCT
router.post("/add", (req, res) => {
    const { name, description, mrp, price, discount, tax_rate, stock, image, category_id } = req.body;

    const sql = `INSERT INTO Products
    (name, description, mrp, price, discount_percent, tax_percent, stock, image, category_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [
        name, description, mrp, price, discount, tax_rate, stock,
        image, category_id || null
    ];

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ message: "Error adding product", error: err.message });
        res.status(201).json({ message: "Product added successfully", productId: result.insertId });
    });
});

// UPDATE PRODUCT
router.put("/update/:id", (req, res) => {
    const { name, description, mrp, price, discount, tax_rate, stock, image, category_id } = req.body;

    const sql = `UPDATE Products SET
    name = ?, description = ?, mrp = ?, price = ?,
    discount_percent = ?, tax_percent = ?, stock = ?,
    image = ?, category_id = ?
    WHERE id = ?`;

    const values = [
        name, description, mrp, price, discount, tax_rate, stock,
        image, category_id || null, req.params.id
    ];

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ message: "Error updating product", error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product updated successfully" });
    });
});

// PERMANENT DELETE PRODUCT
router.delete("/delete/:id", (req, res) => {
    const { id } = req.params;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({ message: "Transaction failed", error: err.message });
        }

        db.query("DELETE FROM Order_Items WHERE product_id = ?", [id], (err) => {
            if (err) {
                return db.rollback(() => {
                    res.status(500).json({ message: "Error deleting order items", error: err.message });
                });
            }

            db.query("DELETE FROM Products WHERE id = ?", [id], (err, result) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).json({ message: "Error deleting product", error: err.message });
                    });
                }

                if (result.affectedRows === 0) {
                    return db.rollback(() => {
                        res.status(404).json({ message: "Product not found" });
                    });
                }

                db.commit((err) => {
                    if (err) {
                        return db.rollback(() => {
                            res.status(500).json({ message: "Commit failed", error: err.message });
                        });
                    }

                    res.json({ message: "Product permanently deleted" });
                });
            });
        });
    });
});
module.exports = router;
