import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./ProductDetails.css";

function ProductDetails() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [product, setProduct] = useState(location.state?.product || null);
    const [loading, setLoading] = useState(!location.state?.product);

    const [showPopup, setShowPopup] = useState(false);
    const [address, setAddress] = useState("");
    const [placing, setPlacing] = useState(false);

    useEffect(() => {
        if (!product) {
            axios.get(`http://localhost:5000/api/products/${id}`)
                .then((response) => {
                    setProduct(response.data);
                })
                .catch((error) => {
                    console.log(error);
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [id, product]);

    if (loading) {
        return <h3 className="text-center mt-5">Loading...</h3>;
    }

    if (!product) {
        return <h3 className="text-center mt-5">Product not found</h3>;
    }

    const price = Number(product.price || 0);
    const mrp = Number(product.mrp || product.price || 0);

    const discount = Number(
        product.discount_percent ||
        (mrp > price ? Math.round((mrp - price) / mrp * 100) : 0)
    );

    const handleConfirmOrder = async () => {
        if (!address.trim()) {
            alert("Please enter your shipping address");
            return;
        }

        try {
            setPlacing(true);

            const response = await axios.post(
                "http://localhost:5000/api/orders/place",
                {
                    user_id: 1,
                    shipping_address: address,
                    items: [
                        {
                            product_id: product.id,
                            quantity: 1
                        }
                    ]
                }
            );

            navigate("/order-success", {
                state: {
                    order: {
                        order_id: response.data.orderId,
                        product_name: product.name,
                        quantity: 1,
                        total_amount: response.data.total_amount,
                        status: response.data.status,
                        address: address
                    }
                }
            });

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to place order. Please try again."
            );
        } finally {
            setPlacing(false);
        }
    };

    return (
        <div className="container product-details-page">

            <button
                className="btn btn-outline-secondary mb-4"
                onClick={() => navigate(-1)}
                style={{
                    position: "fixed",
                    top: "15px",
                    left: "15px",
                    zindex: 1000,
                    border: "none",
                    background: "transparent",
                    fontSize: "28px",
                    padding: "0",
                    color: "#14213d"
                }}
            >
                ←
            </button>

            <div className="row align-items-center">

                <div className="col-md-6 text-center">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="details-image"
                    />
                </div>

                <div className="col-md-6">

                    <h1>{product.name}</h1>

                    <p>{product.description}</p>

                    <h3>₹{price.toFixed(2)}</h3>

                    {mrp > price && (
                        <p>
                            MRP: <del>₹{mrp.toFixed(2)}</del>
                        </p>
                    )}

                    <p>Discount: {discount}% OFF</p>

                    <p>
                        Category: {product.category_name || product.category_id || "N/A"}
                    </p>

                    <p>Tax: {product.tax_percent ?? 18}%</p>

                    <p>Available Stock: {product.stock}</p>

                    <button
                        className="btn btn-primary btn-lg"
                        disabled={Number(product.stock) <= 0}
                        onClick={() => setShowPopup(true)}
                    >
                        {Number(product.stock) <= 0
                            ? "Out of Stock"
                            : "Place Order"}
                    </button>

                </div>
            </div>

            {showPopup && (
                <div className="order-popup-overlay">

                    <div className="order-popup">

                        <h4>Confirm Your Order</h4>

                        <hr />

                        <p>
                            <strong>Product:</strong> {product.name}
                        </p>

                        <p>
                            <strong>Quantity:</strong> 1
                        </p>

                        <p>
                            <strong>Amount:</strong> ₹{price.toFixed(2)}
                        </p>

                        <div className="mb-3">
                            <label className="form-label">
                                Shipping Address
                            </label>

                            <textarea
                                className="form-control"
                                rows="4"
                                placeholder="Enter your complete delivery address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>

                        <div className="d-flex justify-content-end gap-2">

                            <button
                                className="btn btn-secondary"
                                disabled={placing}
                                onClick={() => setShowPopup(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-primary"
                                disabled={placing}
                                onClick={handleConfirmOrder}
                            >
                                {placing ? "Placing..." : "Yes, Confirm"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default ProductDetails;