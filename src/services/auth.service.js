const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");
const env = require("../config/env");
const jwt = require("jsonwebtoken");
const roles = require("../constants/roles");

// Generate JWT access token
const generateToken = (userId) => {
    return jwt.sign(
        { sub: userId.toString() },
        env.jwt.secret,
        { expiresIn: env.jwt.expiresIn }
    );
};

// Register User
const registerUser = async ({ name, email, password }) => {
    const dupEmail = await User.isEmailTaken(email);

    if (dupEmail) {
        throw new ApiError(409, "Email already taken");
    }

    const user = await User.create({
        name,
        email,
        password,
        role: roles.EMPLOYEE,
    });

    return user.toJSON();
};

// Login User
const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (!user.isActive) {
        throw new ApiError(403, "Account is inactive");
    }

    const token = generateToken(user._id);

    return {
        user: user.toJSON(),
        accessToken: token,
    };
};

module.exports = {
    registerUser,
    loginUser,
};