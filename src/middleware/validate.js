const Joi = require("joi");
const ApiError = require("../utils/ApiError");

/**
 * Express middleware factory for validating incoming HTTP requests against a Joi schema.
 *
 * @param {Object} schema - An object defining Joi validation rules for request properties (e.g., { body, params, query }).
 * @returns {Function} Express middleware function (req, res, next).
 */
const validate = (schema) => {
    // Pre-compile the schema once when the middleware is initialized to improve runtime performance
    const compiledSchema = Joi.compile(schema);

    return (req, res, next) => {
        const requestData = {};

        // Dynamically pick only the request parts (body, params, query, etc.) defined in the schema
        Object.keys(schema).forEach((key) => {
            requestData[key] = req[key] ?? {};
        });

        // Validate the extracted request data against the compiled schema
        const { error, value } = compiledSchema.validate(requestData, {
            abortEarly: false,   // Collect all validation errors instead of stopping at the first one
            convert: true,       // Automatically cast values to their expected types (e.g., string "123" -> number 123)
            allowUnknown: false, // Reject any unexpected fields not explicitly defined in the schema
        });

        // If validation fails, format all error messages and pass a 400 Bad Request to the error handler
        if (error) {
            const message = error.details
                .map((err) => err.message)
                .join(", ");

            return next(new ApiError(400, message));
        }

        // Attach the sanitized and type-converted data to the request object for downstream handlers
        req.validated = value;

        // Proceed to the next middleware or route controller
        next();
    };
};

module.exports = validate;