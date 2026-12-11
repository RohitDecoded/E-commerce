import { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
    const [data, setData] = useState({
        totalProducts: 0,
        totalCategories: 0,
        totalUsers: 0,
        totalOrders: 0,
        totalSales: 0,
    });

    useEffect(() => {
        axios.get("http://localhost:5000/api/dashboard/admin")
            .then((res) => {
                setData(res.data);
            })
            .catch((err) => {
                console.log("Dashboard API Error:", err.message);
            });
    }, []);

    const cards = [
        { title: "Total Products", value: data.totalProducts },
        { title: "Total Categories", value: data.totalCategories },
        { title: "Total Users", value: data.totalUsers },
        { title: "Total Orders", value: data.totalOrders },
        {
            title: "Total Sales",
            value: "₹" + Number(data.totalSales).toLocaleString("en-IN")
        },
    ];

    return (
        <div className="dashboard">
            <h1>Dashboard</h1>

            <p className="dashboard-subtitle">
                Overview of your Store
            </p>

            <div className="dashboard-cards">
                {cards.map((item, idx) => (
                    <div className="dashboard-card" key={idx}>
                        <p>{item.title}</p>
                        <h2>{item.value}</h2>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;