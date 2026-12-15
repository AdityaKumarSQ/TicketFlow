const Joi = require("joi");
const ApiError = require("../utils/ApiError");

const validate = (schema) => {
    const compiledSchema = Joi.compile(schema);

    return (req, res, next) => {
        const requestData = {};

        // Extract body, params and query based on schema
        Object.keys(schema).forEach((key) => {
            requestData[key] = req[key] ?? {};
        });

        // Validate request data
        const { error, value } = compiledSchema.validate(requestData, {
            abortEarly: false,
            convert: true,
            allowUnknown: false,
        });

        // Forward validation errors
        if (error) {
            const message = error.details
                .map((err) => err.message)
                .join(", ");

            return next(new ApiError(400, message));
        }

        // Store validated and normalized data
        req.validated = value;

        next();
    };
};

module.exports = validate;