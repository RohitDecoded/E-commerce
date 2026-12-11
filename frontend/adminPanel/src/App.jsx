import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import Products from "./Products";
import Categories from "./Categories";
import Orders from "./Orders";
import Users from "./Users";
import "./App.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="page-area">
        <nav className="navbar">
          <h2>Dashboard Panel</h2>
          <p>Welcome back</p>
        </nav>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
           <Route path="orders" element={<Orders />} />
           <Route path="users" element={<Users />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;