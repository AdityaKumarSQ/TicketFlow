const env= require("./config/env");

const app = require("./app");
const connectDB=require("./config/db");
const logger = require("./config/logger");

const PORT= env.PORT;
const startServer=async()=>{
    try {
      await  connectDB();
        app.listen(PORT,()=>{
           logger.info(`Server is running on port ${PORT}`);
        })
    } catch (error) {
      logger.error(`Server startup failed: ${error.message}`);
    process.exit(1);
    }
}

startServer();