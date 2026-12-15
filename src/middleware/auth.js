const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const env = require("../config/env");
const User = require("../models/user.model");

const protect = async (req, res, next) => {
    try {
        // 1. Extract authorization header
        const authorization = req.headers.authorization;

        if (!authorization) {
            throw new ApiError(401, "Authentication required");
        }

        // 2. Validate Bearer token format
        const parts = authorization.split(" ");

        if (
            parts.length !== 2 ||
            parts[0].toLowerCase() !== "bearer" ||
            !parts[1]
        ) {
            throw new ApiError(401, "Invalid authorization format");
        }

        const token = parts[1];

        // 3. Verify JWT
        let decoded;

        try {
            decoded = jwt.verify(token, env.jwt.secret, {
                algorithms: ["HS256"],
            });
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new ApiError(401, "Token expired");
            }

            if (
                error.name === "JsonWebTokenError" ||
                error.name === "NotBeforeError"
            ) {
                throw new ApiError(401, "Invalid token");
            }

            throw error;
        }

        // 4. Validate user ID
        if (!mongoose.isObjectIdOrHexString(decoded.sub)) {
            throw new ApiError(401, "Invalid token");
        }

        // 5. Fetch user from database
        const user = await User.findById(decoded.sub)
            .select("-password");

        if (!user) {
            throw new ApiError(401, "User not found");
        }

        // 6. Check account status
        if (!user.isActive) {
            throw new ApiError(403, "Account is inactive");
        }

        // 7. Attach authenticated user
        req.user = user;

        // 8. Continue request
        next();

    } catch (error) {
        next(error);
    }
};

module.exports = protect;