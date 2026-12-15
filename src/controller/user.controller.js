const ApiResponse = require("../utils/ApiResponse");

const getMe = (req, res, next) => {
    try {
        return res.status(200).json(
            new ApiResponse(
                200,
                req.user,
                "User profile fetched successfully"
            )
        );
    } catch (error) {
        next(error);
    }
};

module.exports = { getMe };