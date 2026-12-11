import { useState, useEffect } from "react";
import axios from "axios";
import "./Order.css";

const API = "http://localhost:5000/api/orders";

function Orders() {
const [orders, setOrders] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const fetchOrders = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await axios.get(API);
        setOrders(response.data);
    } catch (err) {
        console.log("Orders API Error:", err);
        setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to fetch orders"
        );
    } finally {
        setLoading(false);
    }
};

useEffect(() => {
    fetchOrders();
}, []);

return (
    <div className="orders-page">
        <div className="orders-heading">
            <h1>All Orders</h1>
            <button onClick={fetchOrders}>Refresh Orders</button>
        </div>

        {loading && <p>Loading orders...</p>}

        {error && <p className="orders-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
            <p>No orders found.</p>
        )}

        {!loading && !error && orders.length > 0 && (
            <div className="orders-table-container">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>User ID</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Address</th>
                            <th>Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {orders.map((order, idx) => (
                            <tr key={idx}>
                                <td>{order.order_id}</td>
                                <td>{order.customer_name || "N/A"}</td>
                                <td>{order.user_id}</td>
                                <td>
                                    ₹{Number(order.total_amount).toFixed(2)}
                                </td>
                                <td>{order.status}</td>
                                <td>{order.shipping_address}</td>
                                <td>
                                    {order.created_at
                                        ? new Date(order.created_at).toLocaleDateString()
                                        : "N/A"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </div>
);

}

export default Orders;