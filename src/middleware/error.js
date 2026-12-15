const ApiError = require("../utils/ApiError");
const logger = require("../config/logger");
const config = require("../config/env");

// Convert errors into ApiError
const errorConverter = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        let statusCode = 500;
        let message = error.message || "Internal Server Error";
        let isOperational = false;

        if (error.name === "ValidationError") {
            statusCode = 400;
            isOperational = true;
        } else if (error.name === "CastError") {
            statusCode = 400;
            message = "Invalid resource ID or field value";
            isOperational = true;
        } else if (error.code === 11000) {
            statusCode = 409;
            message = "Resource already exists";
            isOperational = true;
        } else if (
            Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 &&
            error.statusCode < 500
        ) {
            statusCode = error.statusCode;
            isOperational = true;
        }

        error = new ApiError(
            statusCode,
            message,
            isOperational,
            err.stack
        );
    }

    next(error);
};

// Handle errors and send response
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let { statusCode, message } = err;

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {
        statusCode = 500;
    }

    // Hide internal errors in production
    if (
        config.env === "production" &&
        (!err.isOperational || statusCode >= 500)
    ) {
        statusCode = 500;
        message = "Internal Server Error";
    }

    // Log server-side errors
    if (statusCode >= 500) {
        logger.error(err.stack || err.message);
    }

    const response = {
        success: false,
        statusCode,
        message,
    };

    // Include stack trace only in development
    if (config.env === "development") {
        response.stack = err.stack;
    }

    return res.status(statusCode).json(response);
};

module.exports = {
    errorConverter,
    errorHandler,
};