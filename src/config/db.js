
const mongoose = require("mongoose");
const config = require("./env");
const logger = require("./logger");

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      config.mongoose.url
    );

    logger.info("MongoDB connected successfully");

    logger.info(
      `Database: ${connection.connection.name}`
    );
  } catch (error) {
    logger.error(
      `Database connection failed: ${error.message}`
    );

    throw error;
  }
};

module.exports = connectDB;