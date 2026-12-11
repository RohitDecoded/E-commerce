const express = require("express");
const router = express.Router();
const db = require("./db");

// GET ALL CATEGORIES
router.get("/", (req, res) => {
    const sql = `
        SELECT id, name, description, isActive
        FROM Categories
        ORDER BY id ASC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching categories",
                error: err.message
            });
        }

        res.json(result);
    });
});

// GET SINGLE CATEGORY
router.get("/:id", (req, res) => {
    const { id } = req.params;

    const sql = `
        SELECT id, name, description, isActive, created_at
        FROM Categories
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching category",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json(result[0]);
    });
});

// ADD CATEGORY
router.post("/add", (req, res) => {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Category name is required"
        });
    }

    const sql = `
        INSERT INTO Categories (name, description)
        VALUES (?, ?)
    `;

    db.query(sql, [name.trim(), description || null], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error adding category",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Category added successfully",
            categoryId: result.insertId
        });
    });
});

// UPDATE CATEGORY
router.put("/update/:id", (req, res) => {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Category name is required"
        });
    }

    const sql = `
        UPDATE Categories
        SET name = ?, description = ?, isActive = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name.trim(), description || null, isActive ?? 1, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error updating category",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Category not found or no changes made"
                });
            }

            res.json({
                message: "Category updated successfully"
            });
        }
    );
});

// DELETE CATEGORY
router.delete("/delete/:id", (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM Categories WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting category",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted successfully"
        });
    });
});

module.exports = router;