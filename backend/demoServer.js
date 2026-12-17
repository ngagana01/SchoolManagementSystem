
require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDemoDB = require("./config/demoDb");
const { initializeSocket } = require("./config/socket");

const startDemoServer = async () => {
  await connectDemoDB();

  const server = http.createServer(app);

  initializeSocket(server);

  const PORT = process.env.PORT || process.env.DEMO_PORT || 5001;

  server.listen(PORT, () => {
    console.log(`Demo Server Running on Port ${PORT}`);
    console.log("Read-only demo environment");
  });
};

startDemoServer();
