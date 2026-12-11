const express = require("express");
const router = express.Router();
const db = require("./db");

// ADMIN DASHBOARD
router.get("/admin", (req, res) => {
    const sql = `
        SELECT
            (SELECT COUNT(*) FROM Products) AS totalProducts,
            (SELECT COUNT(*) FROM Categories) AS totalCategories,
            (SELECT COUNT(*) FROM Users) AS totalUsers,
            (SELECT COUNT(*) FROM Orders) AS totalOrders,
            (SELECT COALESCE(SUM(total_amount), 0)
             FROM Orders
             WHERE status != 'Cancelled') AS totalSales,
            (SELECT COALESCE(SUM(stock), 0)
             FROM Products) AS totalStock
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching admin dashboard",
                error: err.message
            });
        }

        res.json(result[0]);
    });
});

// USER DASHBOARD
router.get("/user/:user_id", (req, res) => {
    const userId = Number(req.params.user_id);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    const sql = `
        SELECT
            COUNT(*) AS totalOrders,
            COALESCE(
                SUM(CASE WHEN status = 'Pending'
                    THEN 1 ELSE 0 END), 0
            ) AS pendingOrders,
            COALESCE(
                SUM(CASE WHEN status = 'Delivered'
                    THEN 1 ELSE 0 END), 0
            ) AS deliveredOrders,
            COALESCE(
                SUM(CASE WHEN status = 'Cancelled'
                    THEN 1 ELSE 0 END), 0
            ) AS cancelledOrders,
            COALESCE(
                SUM(CASE WHEN status != 'Cancelled'
                    THEN total_amount ELSE 0 END), 0
            ) AS totalSpending
        FROM Orders
        WHERE user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching user dashboard",
                error: err.message
            });
        }

        res.json(result[0]);
    });
});

module.exports = router;