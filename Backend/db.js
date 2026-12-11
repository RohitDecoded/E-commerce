const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Rohit@1234",
    database: "Ecommerce"
});

db.connect((err) => {
    if (err) {
        console.log("database connection failed:", err.message);
    }
    else {
        console.log("MySQL database connected successfully");
    }
});

module.exports = db;