
import { io } from "socket.io-client";

const SOCKET_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

let socket = null;

export const connectSocket = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return null;
  }

  // Reuse an existing connection
  if (socket?.connected) {
    return socket;
  }

  // Close an old connection before creating a new one
  if (socket) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL.replace(/\/$/, ""), {
    auth: {
      token,
    },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
