import { Link, useLocation } from "react-router-dom";

function Sidebar() {
    const location = useLocation();

    return (
        <aside className="sidebar">
            <h2 className="sidebar-title">E-Commerce Admin</h2>

            <div className="sidebar-menu">
                <Link
                    to="/"
                    className={`sidebar-link ${location.pathname === "/" ? "active" : ""}`}
                >
                    Dashboard
                </Link>

                <Link
                    to="/products"
                    className={`sidebar-link ${location.pathname === "/products" ? "active" : ""}`}
                >
                    Products
                </Link>

                <Link
                    to="/categories"
                    className={`sidebar-link ${location.pathname === "/categories" ? "active" : ""}`}
                >
                    Categories
                </Link>

                <Link
                    to="/orders"
                    className={`sidebar-link ${location.pathname === "/orders" ? "active" : ""}`}
                >
                    Orders
                </Link>

                <Link
                    to="/users"
                    className={`sidebar-link ${location.pathname === "/users" ? "active" : ""}`}
                >
                    Users
                </Link>

            </div>

            <div className="sidebar-bottom">
                <Link to="/" className="logout-link">
                    Logout
                </Link>
            </div>
        </aside>
    );
}

export default Sidebar;