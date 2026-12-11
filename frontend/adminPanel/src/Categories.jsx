import { useEffect, useState } from "react";
import axios from "axios";
import "./Categories.css";

const API = "http://localhost:5000/api/categories";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [editCategory, setEditCategory] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        description: "",
        isActive: 1
    });

    // GET ALL CATEGORIES
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(API);
            setCategories(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch categories. Check your backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // FORM INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // OPEN ADD POPUP
    const handleAdd = () => {
        setEditCategory(null);

        setForm({
            name: "",
            description: "",
            isActive: 1
        });

        setError("");
        setShowPopup(true);
    };

    // OPEN EDIT POPUP
    const handleEdit = (category) => {
        setEditCategory(category);

        setForm({
            name: category.name || "",
            description: category.description || "",
            isActive: Number(category.isActive) ? 1 : 0
        });

        setError("");
        setShowPopup(true);
    };

    // CLOSE POPUP
    const handleBack = () => {
        setShowPopup(false);
        setEditCategory(null);
        setError("");
    };

    // ADD OR UPDATE CATEGORY
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const name = form.name.trim();

        if (!name) {
            setError("Category name is required.");
            return;
        }

        const data = {
            name,
            description: form.description.trim(),
            isActive: Number(form.isActive)
        };

        try {
            if (editCategory) {
                await axios.put(
                    `${API}/update/${editCategory.id}`,
                    data
                );
            } else {
                await axios.post(`${API}/add`, data);
            }

            setShowPopup(false);
            setEditCategory(null);

            await fetchCategories();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save category."
            );
        }
    };

    // DELETE CATEGORY
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) return;

        try {
            setError("");

            await axios.delete(`${API}/delete/${id}`);

            await fetchCategories();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete category."
            );
        }
    };

    // SEARCH CATEGORIES
    const filteredCategories = categories.filter((category) => {
        const searchText = search.toLowerCase();

        return (
            String(category.id).includes(searchText) ||
            (category.name || "").toLowerCase().includes(searchText) ||
            (category.description || "").toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="categories-page">

            {/* PAGE HEADER */}
            <div className="categories-header">
                <div>
                    <h1>Categories</h1>
                    <p>Manage your product categories</p>
                </div>

                <button
                    type="button"
                    className="add-category-btn"
                    onClick={handleAdd}
                >
                    Add Category
                </button>
            </div>

            {/* CATEGORY SUMMARY */}
            <div className="category-summary">
                <div className="category-summary-card">
                    <span>Total Categories</span>
                    <h2>{categories.length}</h2>
                </div>

                <div className="category-summary-card">
                    <span>Active Categories</span>
                    <h2>
                        {categories.filter(
                            (category) => Number(category.isActive) === 1
                        ).length}
                    </h2>
                </div>

                <div className="category-summary-card">
                    <span>Inactive Categories</span>
                    <h2>
                        {categories.filter(
                            (category) => Number(category.isActive) === 0
                        ).length}
                    </h2>
                </div>
            </div>

            {/* TABLE SECTION */}
            <div className="categories-content">

                <div className="categories-toolbar">
                    <h2>All Categories</h2>

                    <input
                        type="text"
                        placeholder="Search categories..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {error && !showPopup && (
                    <p className="categories-error">{error}</p>
                )}

                <div className="categories-table-wrapper">
                    <table className="categories-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Category Name</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="categories-empty">
                                        Loading categories...
                                    </td>
                                </tr>
                            ) : filteredCategories.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="categories-empty">
                                        No categories found.
                                    </td>
                                </tr>
                            ) : (
                                filteredCategories.map((category, idx) => (
                                    <tr key={idx}>
                                        <td>{category.id}</td>

                                        <td className="category-name">
                                            {category.name}
                                        </td>

                                        <td className="category-description">
                                            {category.description || "—"}
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    Number(category.isActive) === 1
                                                        ? "category-status active"
                                                        : "category-status inactive"
                                                }
                                            >
                                                {Number(category.isActive) === 1
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="category-actions">
                                                <button
                                                    type="button"
                                                    className="category-edit-btn"
                                                    onClick={() =>
                                                        handleEdit(category)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="category-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(category.id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="categories-footer">
                    Showing {filteredCategories.length} of {categories.length} categories
                </div>
            </div>

            {/* ADD / EDIT POPUP */}
            {showPopup && (
                <div
                    className="category-popup-overlay"
                    onClick={handleBack}
                >
                    <div
                        className="category-popup"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="category-popup-header">
                            <h2>
                                {editCategory
                                    ? "Edit Category"
                                    : "Add Category"}
                            </h2>

                            <button
                                type="button"
                                className="category-popup-close"
                                onClick={handleBack}
                            >
                                ×
                            </button>
                        </div>

                        {error && (
                            <p className="categories-error">{error}</p>
                        )}

                        <form onSubmit={handleSubmit}>
                            <label htmlFor="category-name">
                                Category Name
                            </label>

                            <input
                                id="category-name"
                                name="name"
                                type="text"
                                placeholder="Enter category name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="category-description">
                                Description
                            </label>

                            <textarea
                                id="category-description"
                                name="description"
                                placeholder="Enter category description"
                                value={form.description}
                                onChange={handleChange}
                                rows="3"
                            />

                            <label htmlFor="category-status">
                                Status
                            </label>

                            <select
                                id="category-status"
                                name="isActive"
                                value={form.isActive}
                                onChange={handleChange}
                            >
                                <option value={1}>Active</option>
                                <option value={0}>Inactive</option>
                            </select>

                            <div className="category-popup-buttons">
                                <button
                                    type="button"
                                    className="category-cancel-btn"
                                    onClick={handleBack}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="category-save-btn"
                                >
                                    {editCategory
                                        ? "Update Category"
                                        : "Add Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Categories;