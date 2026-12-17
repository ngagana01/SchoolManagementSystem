
const mongoose = require("mongoose");

const connectDemoDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "school_management_demo",
    });

    if (mongoose.connection.name !== "school_management_demo") {
      throw new Error(
        `Unexpected database: ${mongoose.connection.name}`
      );
    }

    console.log("Demo MongoDB Connected:", mongoose.connection.name);
  } catch (error) {
    console.error("Demo MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDemoDB;
