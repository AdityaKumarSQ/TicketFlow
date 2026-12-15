const express=require("express");
const {errorConverter, errorHandler} = require("./middleware/error");
const ApiError = require("./utils/ApiError");
const apiRoute=require("./routes/V1/index");
const logger = require("./config/logger");
const morgan =require("morgan");
const helmet = require('helmet');
const cors = require('cors');
const app=express();



app.use(
    morgan("dev", {
        stream: {
            write: (message) => logger.info(message.trim())
        }
    })
);
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));


app.use("/api/v1",apiRoute);




// 404 Handler
app.use((req, res, next) => {
    next(new ApiError(
        404,
        `Route ${req.method} ${req.originalUrl} not found`
    ));
});

app.use(errorConverter);
app.use(errorHandler);




module.exports=app;