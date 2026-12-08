
require("dotenv").config();
console.log("EMAIL_USER loaded:", !!process.env.EMAIL_USER);
console.log("EMAIL_APP_PASSWORD loaded:", !!process.env.EMAIL_APP_PASSWORD);
console.log("MONGO_URI loaded:", !!process.env.MONGO_URI);

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const { initializeSocket } = require("./config/socket");

// Connect MongoDB
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

const PORT = process.env.PORT || 5000;

// Start server
server.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
  console.log("Socket.IO is ready");
});
