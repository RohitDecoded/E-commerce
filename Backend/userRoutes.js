const express = require("express");
const router = express.Router();
const db = require("./db");

// GET ALL USERS
router.get("/", (req, res) => {
    const sql = `
        SELECT id, name, email, created_at
        FROM Users
        ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching users",
                error: err.message
            });
        }

        res.json(result);
    });
});

// GET SINGLE USER
router.get("/:id", (req, res) => {
    const { id } = req.params;

    const sql = `
        SELECT id, name, email, created_at
        FROM Users
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching user",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result[0]);
    });
});

// DELETE USER
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM Users WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting user",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully"
        });
    });
});

module.exports = router;