import { useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";

function OrderSuccess() {
    const location = useLocation();
    const navigate = useNavigate();

    const order = location.state?.order;

    if (!order) {
        return (
            <div className="container text-center mt-5">
                <h3>Order information not found</h3>

                <button
                    className="btn btn-primary mt-3"
                    onClick={() => navigate("/")}
                >
                    Back to Home
                </button>
            </div>
        );
    }

    return (
        <div className="container order-success-page">

            <div className="order-success-card">

                <div className="success-icon">
                    ✓
                </div>

                <h1>Order Placed Successfully!</h1>

                <p className="success-message">
                    Thank you for your order. Your order has been confirmed.
                </p>

                <div className="order-info">

                    <div>
                        <span>Order ID</span>
                        <strong>#{order.order_id || order.id}</strong>
                    </div>

                    <div>
                        <span>Product</span>
                        <strong>{order.product_name || "Your product"}</strong>
                    </div>

                    <div>
                        <span>Quantity</span>
                        <strong>{order.quantity || 1}</strong>
                    </div>

                    <div>
                        <span>Total Amount</span>
                        <strong>
                            ₹{Number(order.total_amount || 0).toFixed(2)}
                        </strong>
                    </div>

                    <div>
                        <span>Order Status</span>
                        <strong>{order.status || "Pending"}</strong>
                    </div>

                    <div>
                        <span>Shipping Address</span>
                        <strong>{order.address || "Not available"}</strong>
                    </div>

                </div>

                <button
                    className="btn btn-primary home-button"
                    onClick={() => navigate("/")}
                >
                    Continue Shopping
                </button>

            </div>

        </div>
    );
}

export default OrderSuccess;