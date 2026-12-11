const express = require("express");
const cors = require("cors")

const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");
const userRoutes = require("./userRoutes");
const orderRoutes = require("./orderRoutes");
const dashboardRoutes = require("./dashboardRoutes");

const app = express();

app.use(express.json());
app.use(cors());
// HOME ROUTE
app.get("/", (req, res) => {
    res.send("My E-commerce Backend is Running");
});

// PRODUCT APIs
app.use("/api/products", productRoutes);

// CATEGORY APIs
app.use("/api/categories", categoryRoutes);

// USER APIs
app.use("/api/users", userRoutes);

// ORDER APIs
app.use("/api/orders", orderRoutes);

// DASHBOARD APIs
app.use("/api/dashboard", dashboardRoutes);

// SERVER
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});