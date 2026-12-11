import { useEffect, useState } from "react";
import axios from "axios";
import "./Products.css";

function Products() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [form, setForm] = useState({
        name: "",
        description: "",
        mrp: "",
        price: "",
        discount: "",
        tax_rate: "",
        stock: "",
        image: "",
        category_id: ""
    });

    const getProducts = async () => {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/products"
            );

            setProducts(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.products || []
            );

            setError("");
        } catch (err) {
            setError("Unable to load products. Check your backend server.");
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditProduct(null);

        setForm({
            name: "",
            description: "",
            mrp: "",
            price: "",
            discount: "",
            tax_rate: "",
            stock: "",
            image: "",
            category_id: ""
        });

        setShowPopup(true);
    };

    const handleEdit = (product) => {
        setEditProduct(product);

        setForm({
            name: product.name || product.title || "",
            description: product.description || "",
            mrp: product.mrp ?? "",
            price: product.price ?? "",
            discount: product.discount_percent ?? "",
            tax_rate: product.tax_percent ?? "",
            stock: product.stock ?? "",
            image: product.image || "",
            category_id: product.category_id ?? ""
        });

        setShowPopup(true);
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleBack = () => {
        setShowPopup(false);
        setEditProduct(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const productData = {
                ...form,
                mrp: Number(form.mrp),
                price: Number(form.price),
                discount: Number(form.discount),
                tax_rate: Number(form.tax_rate),
                stock: Number(form.stock),
                category_id: form.category_id
                    ? Number(form.category_id)
                    : null
            };

            if (editProduct) {
                await axios.put(
                    `http://localhost:5000/api/products/update/${editProduct.id}`,
                    productData
                );

                alert("Product updated successfully");
            } else {
                await axios.post(
                    "http://localhost:5000/api/products/add",
                    productData
                );

                alert("Product added successfully");
            }

            setShowPopup(false);
            setEditProduct(null);
            setLoading(true);
            await getProducts();

        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to save product"
            );
        }
    };

   const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        await axios.delete(`http://localhost:5000/api/products/delete/${id}`);

        alert("Product deleted successfully");

        setProducts(products.filter((product) => product.id !== id));
    } catch (err) {
        console.log("Delete error:", err.response?.data || err.message);

        alert(
            err.response?.data?.error ||
            err.response?.data?.message ||
            "Failed to delete product"
        );
    }
};
    useEffect(() => {
        getProducts();
    }, []);

    const filteredProducts = products.filter((product) =>
        (product.name || product.title || "")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="products-page">
            <div className="products-header">
                <div>
                    <h1>Products</h1>
                    <p>Manage your store products</p>
                </div>

                <button
                    className="add-product-btn"
                    onClick={handleAdd}
                >
                    Add Product
                </button>
            </div>

            <div className="products-toolbar">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <span>
                    Total Products: {filteredProducts.length}
                </span>
            </div>

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : (
                <div className="products-table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Image</th>
                                <th>Product Name</th>
                                <th>MRP</th>
                                <th>Selling Price</th>
                                <th>Discount</th>
                                <th>Tax Rate</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredProducts.map((product, idx) => (
                                <tr key={idx}>
                                    <td>{idx + 1}</td>

                                    <td>
                                        {product.image ? (
                                            <img
                                                src={product.image}
                                                alt={product.name || "Product"}
                                                className="product-image"
                                            />
                                        ) : (
                                            "No image"
                                        )}
                                    </td>

                                    <td>{product.name || product.title}</td>
                                    <td>
                                        Rs. {Number(
                                            product.mrp ?? product.price ?? 0
                                        ).toFixed(2)}
                                    </td>
                                    <td>
                                        Rs. {Number(product.price || 0).toFixed(2)}
                                    </td>
                                    <td>{Number(product.discount_percent || 0).toFixed(2)}%</td>
                                    <td>{Number(product.tax_percent || 0).toFixed(2)}%</td>
                                    <td>{product.stock ?? 0}</td>

                                    <td>
                                        <div className="action">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(product)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(product.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan={9}>No products found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showPopup && (
                <div className="popup-overlay">
                    <div className="popup-box">
                        <div className="popup-header">
                            <h2>
                                {editProduct ? "Edit Product" : "Add Product"}
                            </h2>
                            <button type="button"
                                className="popup-close"
                                onClick={handleBack}
                            >x</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <label htmlFor="product-name">
                                Product Name
                            </label>
                            <input
                                id="product-name"
                                name="name"
                                placeholder="Enter product name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-description">
                                Description
                            </label>
                            <textarea
                                id="product-description"
                                name="description"
                                placeholder="Enter product description"
                                value={form.description}
                                onChange={handleChange}
                            />

                            <label htmlFor="product-mrp">
                                MRP (₹)
                            </label>
                            <input
                                id="product-mrp"
                                name="mrp"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter MRP"
                                value={form.mrp}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-price">
                                Selling Price (₹)
                            </label>
                            <input
                                id="product-price"
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter selling price"
                                value={form.price}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-discount">
                                Discount (%)
                            </label>
                            <input
                                id="product-discount"
                                name="discount"
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                placeholder="Enter discount percentage"
                                value={form.discount}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-tax">
                                Tax Rate (%)
                            </label>
                            <input
                                id="product-tax"
                                name="tax_rate"
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                placeholder="Enter tax rate"
                                value={form.tax_rate}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-stock">
                                Stock Quantity
                            </label>
                            <input
                                id="product-stock"
                                name="stock"
                                type="number"
                                min="0"
                                placeholder="Enter stock quantity"
                                value={form.stock}
                                onChange={handleChange}
                                required
                            />

                            <label htmlFor="product-image">
                                Image URL
                            </label>
                            <input
                                id="product-image"
                                name="image"
                                type="url"
                                placeholder="Enter image URL"
                                value={form.image}
                                onChange={handleChange}
                            />

                            <label htmlFor="product-category">
                                Category ID
                            </label>
                            <input
                                id="product-category"
                                name="category_id"
                                type="number"
                                min="1"
                                placeholder="Enter category ID"
                                value={form.category_id}
                                onChange={handleChange}
                            />

                            <div className="popup-buttons">
                                <button type="submit">
                                    {editProduct
                                        ? "Update Product"
                                        : "Add Product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Products;