import { useEffect, useState } from "react";
import axios from "axios";
import "./Users.css";

const API = "http://localhost:5000/api/users";

function Users() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(API);
            setUsers(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch users."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleView = async (id) => {
        try {
            const response = await axios.get(`${API}/${id}`);
            setSelectedUser(response.data);
            setShowPopup(true);
        } catch (err) {
            alert(
                err.response?.data?.message || "Unable to fetch user details."
            );
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(`${API}/${id}`);

            setUsers((previousUsers) =>
                previousUsers.filter((user) => user.id !== id)
            );

            if (selectedUser?.id === id) {
                setSelectedUser(null);
                setShowPopup(false);
            }
        } catch (err) {
            alert(
                err.response?.data?.message || "Unable to delete user."
            );
        }
    };

    const filteredUsers = users.filter((user) =>
        `${user.name || ""} ${user.email || ""} ${user.id}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="users-page">
            <div className="users-heading">
                <div>
                    <h1>Users</h1>
                    <p>Manage registered customers</p>
                </div>

                <button
                    className="users-refresh-btn"
                    onClick={fetchUsers}
                >
                    Refresh
                </button>
            </div>

            <div className="users-stats">
                <div className="users-stat-card">
                    <p>Total Users</p>
                    <h2>{users.length}</h2>
                </div>

                <div className="users-stat-card">
                    <p>Filtered Results</p>
                    <h2>{filteredUsers.length}</h2>
                </div>
            </div>

            <div className="users-table-container">
                <div className="users-toolbar">
                    <h2>All Users</h2>

                    <input
                        type="text"
                        placeholder="Search by name, email or ID"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="users-message">Loading users...</p>
                ) : error ? (
                    <div className="users-message">
                        <p>{error}</p>
                        <button onClick={fetchUsers}>Try Again</button>
                    </div>
                ) : (
                    <div className="users-table-scroll">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Registered On</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user, idx) => (
                                    <tr key={idx}>
                                        <td>{user.id}</td>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            {user.created_at
                                                ? new Date(
                                                    user.created_at
                                                ).toLocaleDateString()
                                                : "—"}
                                        </td>
                                        <td>
                                            <div className="users-actions">
                                                <button
                                                    className="users-view-btn"
                                                    onClick={() =>
                                                        handleView(user.id)
                                                    }
                                                >
                                                    View
                                                </button>

                                                <button
                                                    className="users-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(user.id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredUsers.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="users-no-data"
                                        >
                                            No users found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showPopup && selectedUser && (
                <div
                    className="users-popup-overlay"
                    onClick={() => setShowPopup(false)}
                >
                    <div
                        className="users-popup"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="users-popup-heading">
                            <h2>User Details</h2>

                            <button
                                className="users-close-btn"
                                onClick={() => setShowPopup(false)}
                            >
                                Close
                            </button>
                        </div>

                        <div className="users-detail-row">
                            <span>User ID</span>
                            <strong>{selectedUser.id}</strong>
                        </div>

                        <div className="users-detail-row">
                            <span>Name</span>
                            <strong>{selectedUser.name}</strong>
                        </div>

                        <div className="users-detail-row">
                            <span>Email</span>
                            <strong>{selectedUser.email}</strong>
                        </div>

                        <div className="users-detail-row">
                            <span>Registered On</span>
                            <strong>
                                {selectedUser.created_at
                                    ? new Date(
                                        selectedUser.created_at
                                    ).toLocaleString()
                                    : "—"}
                            </strong>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Users;