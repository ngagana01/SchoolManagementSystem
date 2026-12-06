
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;

const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token is required"));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error("Authentication configuration error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return next(new Error("Account not found"));
      }

      if (user.isActive === false) {
        return next(new Error("Your account has been deactivated"));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const room = `user:${socket.user._id}`;

    socket.join(room);

    console.log(`Socket connected: ${socket.user._id}`);

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.user._id}`);
    });
  });

  return io;
};

// Get Socket.IO instance
const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

// Send a notification to its recipient
const emitNotification = (notification) => {
  try {
    if (!io || !notification || !notification.recipient) {
      return;
    }

    const recipientId = notification.recipient.toString();

    io.to(`user:${recipientId}`).emit(
      "notification:new",
      notification
    );
  } catch (error) {
    console.error("Socket notification error:", error);
  }
};

const emitNotificationUpdate = (userId, data) => {
  try {
    if (!io || !userId) {
      return;
    }

    io.to(`user:${userId}`).emit(
      "notification:update",
      data
    );
  } catch (error) {
    console.error("Socket notification update error:", error);
  }
};

module.exports = {
  initializeSocket,
  getIO,
  emitNotification,
  emitNotificationUpdate,
};
