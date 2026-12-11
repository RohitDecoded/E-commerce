import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const API = "http://localhost:5000/api";

function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get(`${API}/products`);
            setProducts(response.data);
        } catch (err) {
            console.log(err);
            setError("Unable to load products.");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(`${API}/categories`);
            setCategories(response.data);
        } catch (err) {
            console.log("Category error:", err);
        }
    };

    const filteredProducts = products.filter((product) => {
        const matchSearch = (product.name || "")
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchCategory = category === "" ||
            String(product.category_id) === String(category);

        return matchSearch && matchCategory;
    });

    const getMRP = (product) =>
        Number(product.mrp || product.price || 0);

    const getSellingPrice = (product) =>
        Number(product.selling_price || product.price || 0);

    const getDiscount = (product) => {
        const mrp = getMRP(product);
        const sellingPrice = getSellingPrice(product);

        if (mrp <= sellingPrice || mrp === 0) return 0;

        return Math.round(((mrp - sellingPrice) / mrp) * 100);
    };

    return (
        <div className="home-page">

            {/* Navbar */}
            <nav className="navbar navbar-expand-lg bg-white shadow-sm px-3 px-md-5">
                <div className="container-fluid">

                    <a className="navbar-brand home-logo" href="/">
                        My Store
                    </a>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#homeNavbar"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="homeNavbar">
                        <div className="ms-auto">
                            <a href="/" className="nav-link home-nav-link">
                                Home
                            </a>
                        </div>
                    </div>

                </div>
            </nav>

            {/* Heading */}
            <div className="container home-container">

                <div className="home-heading">
                    <h1>Our Products</h1>
                    <p>Explore our latest collection</p>
                </div>

                {/* Search and Filter */}
                <div className="row g-3 mb-4">

                    <div className="col-12 col-md-8">
                        <input
                            type="text"
                            className="form-control home-search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="col-12 col-md-4">
                        <select
                            className="form-select home-filter"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>

                            {categories.map((item, idx) => (
                                <option key={idx} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>

                {/* Products */}
                {loading && <p className="text-center">Loading products...</p>}

                {error && <p className="text-danger text-center">{error}</p>}

                {!loading && !error && filteredProducts.length === 0 && (
                    <p className="text-center">No products found.</p>
                )}

                <div className="row g-4">

                    {filteredProducts.map((product, idx) => (
                        <div className="col-6 col-md-4 col-lg-3" key={idx}>

                            <div className="product-card">

                                <div className="product-image-box">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="product-image"
                                    />

                                    {getDiscount(product) > 0 && (
                                        <span className="discount-label">
                                            {getDiscount(product)}% OFF
                                        </span>
                                    )}
                                </div>

                                <div className="product-info">

                                    <h5 className="product-name">
                                        {product.name}
                                    </h5>

                                    <div className="product-prices">
                                        <span className="selling-price">
                                            ₹{getSellingPrice(product).toFixed(2)}
                                        </span>

                                        {getMRP(product) > getSellingPrice(product) && (
                                            <span className="mrp-price">
                                                ₹{getMRP(product).toFixed(2)}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        className="btn btn-primary buy-btn"
                                        onClick={() =>
                                            navigate(`/product/${product.id}`, {
                                                state: { product }
                                            })
                                        }
                                    >
                                        Buy Now
                                    </button>

                                </div>
                            </div>

                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}

export default Home;