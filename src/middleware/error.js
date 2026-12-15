const ApiError = require("../utils/ApiError");
const logger = require("../config/logger");
const config = require("../config/env");


// ======================================================
// 1. ERROR CONVERTER MIDDLEWARE
// ======================================================

// Is middleware ka kaam different types ke errors ko
// hamari custom ApiError class mein convert karna hai.
//
// err  : Application mein generate hua error
// req  : Incoming HTTP request
// res  : Outgoing HTTP response
// next : Error ko next error-handling middleware tak bhejne ke liye
//
// Express mein error-handling middleware ke 4 parameters hote hain.

const errorConverter = (err, req, res, next) => {

    // Original error ko ek local variable mein store kar rahe hain
    // taaki zarurat padne par ise replace kar sakein.
    let error = err;

    // Check kar rahe hain ki error pehle se ApiError ka instance hai ya nahi.
    //
    // Agar pehle se ApiError hai, toh convert karne ki zarurat nahi.
    // Agar normal Error ya Mongoose Error hai, toh convert karenge.
    if (!(error instanceof ApiError)) {

        // Default HTTP status code 500 rakha gaya hai.
        // Unknown errors ko Internal Server Error maana jayega.
        let statusCode = 500;

        // Agar original error mein message available hai,
        // toh wahi use karo, otherwise default message use karo.
        let message = error.message || "Internal Server Error";

        // By default error ko unexpected error maan rahe hain.
        //
        // true  = Known/expected application error
        // false = Unexpected error, programming bug, etc.
        let isOperational = false;


        // --------------------------------------------------
        // CASE 1: MONGOOSE VALIDATION ERROR
        // --------------------------------------------------

        // Jab data Mongoose schema ke validation rules follow
        // nahi karta, tab ValidationError generate hota hai.
        //
        // Example:
        // - Required field missing hai
        // - Email invalid hai (agar schema validator laga hai)
        // - Password minimum length se chhota hai

        if (error.name === "ValidationError") {

            // 400 means Bad Request.
            // Client ne invalid data send kiya hai.
            statusCode = 400;

            // Yeh expected error hai, isliye operational true.
            isOperational = true;


        // --------------------------------------------------
        // CASE 2: MONGOOSE CAST ERROR
        // --------------------------------------------------

        // Jab Mongoose kisi value ko required data type mein
        // convert nahi kar pata, tab CastError generate hota hai.
        //
        // Example:
        // User.findById("invalid-id")
        //
        // MongoDB ObjectId ke format mein ID nahi hai.

        } else if (error.name === "CastError") {

            statusCode = 400;

            // Original technical message ki jagah
            // user-friendly message return karenge.
            message = "Invalid resource ID or field value";

            isOperational = true;


        // --------------------------------------------------
        // CASE 3: MONGODB DUPLICATE KEY ERROR
        // --------------------------------------------------

        // MongoDB error code 11000 duplicate key ko represent karta hai.
        //
        // Example:
        // Agar email field unique indexed hai aur user
        // existing email se registration karne ki koshish karta hai.

        } else if (error.code === 11000) {

            // 409 means Conflict.
            // Requested resource existing resource se conflict kar raha hai.
            statusCode = 409;

            message = "Resource already exists";

            isOperational = true;


        // --------------------------------------------------
        // CASE 4: OTHER CLIENT-SIDE HTTP ERRORS
        // --------------------------------------------------

        // Check kar rahe hain ki original error ke paas
        // valid 4xx HTTP status code available hai ya nahi.
        //
        // Number.isInteger() ensure karta hai ki statusCode
        // ek valid integer number hai.
        //
        // Examples:
        // 400 - Bad Request
        // 401 - Unauthorized
        // 403 - Forbidden
        // 404 - Not Found
        // 429 - Too Many Requests

        } else if (
            Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 &&
            error.statusCode < 500
        ) {

            // Original HTTP status code preserve karenge.
            statusCode = error.statusCode;

            // Client-side HTTP error ko expected error maan rahe hain.
            isOperational = true;
        }


        // --------------------------------------------------
        // CONVERT ERROR INTO CUSTOM API ERROR
        // --------------------------------------------------

        // Ab normal Error, Mongoose Error ya MongoDB Error
        // ko standard ApiError object mein convert kar rahe hain.
        //
        // statusCode    : HTTP response status code
        // message       : Error ka readable message
        // isOperational : Error expected hai ya unexpected
        // err.stack     : Original error ki debugging information

        error = new ApiError(
            statusCode,
            message,
            isOperational,
            err.stack
        );
    }

    // Converted error ko next error-handling middleware
    // yani errorHandler ke paas bhej rahe hain.
    //
    // next(error) Express ko batata hai ki error-handling
    // middleware execute karna hai.
    next(error);
};


// ======================================================
// 2. GLOBAL ERROR HANDLER MIDDLEWARE
// ======================================================

// Is middleware ka kaam final error response client ko bhejna hai.
//
// Responsibilities:
// 1. HTTP status code validate karna.
// 2. Production mein sensitive errors hide karna.
// 3. Server errors ko log karna.
// 4. Standard JSON response return karna.

const errorHandler = (err, req, res, next) => {


    // --------------------------------------------------
    // CHECK IF RESPONSE HEADERS ARE ALREADY SENT
    // --------------------------------------------------

    // Agar response headers client ko already send ho chuke hain,
    // toh dobara response send karna safe nahi hai.
    //
    // Otherwise Express mein error aa sakta hai:
    // "Cannot set headers after they are sent to the client"

    if (res.headersSent) {

        // Error ko next error handler ke paas delegate kar rahe hain.
        // Agar koi custom handler nahi hai, toh Express ka
        // default error handler ise handle karega.
        return next(err);
    }


    // --------------------------------------------------
    // EXTRACT STATUS CODE AND MESSAGE
    // --------------------------------------------------

    // Destructuring ki help se error object mein se
    // statusCode aur message extract kar rahe hain.
    //
    // let use kiya hai kyunki aage inki values change ho sakti hain.

    let { statusCode, message } = err;


    // --------------------------------------------------
    // VALIDATE HTTP STATUS CODE
    // --------------------------------------------------

    // Ensure kar rahe hain ki statusCode:
    // 1. Integer number ho.
    // 2. 400 se chhota na ho.
    // 3. 599 se bada na ho.
    //
    // 4xx = Client-side errors
    // 5xx = Server-side errors

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {

        // Invalid status code hone par default 500 use karenge.
        statusCode = 500;
    }


    // --------------------------------------------------
    // HIDE SENSITIVE ERRORS IN PRODUCTION
    // --------------------------------------------------

    // Production environment mein internal technical details
    // client ko expose nahi karni chahiye.
    //
    // Condition:
    // Application production mein ho AND
    // (
    //     Error unexpected ho
    //     OR
    //     Status code 500 ya usse bada ho
    // )
    //
    // Isse database details, internal error messages aur
    // implementation-related information expose nahi hogi.

    if (
        config.env === "production" &&
        (!err.isOperational || statusCode >= 500)
    ) {

        // Client ko generic error response bhejenge.
        statusCode = 500;
        message = "Internal Server Error";
    }


    // --------------------------------------------------
    // LOG SERVER-SIDE ERRORS
    // --------------------------------------------------

    // Sirf 5xx errors ko error level par log kar rahe hain.
    //
    // Example:
    // - Database connection failure
    // - Unexpected programming error
    // - Internal server failure
    //
    // Original stack trace log karenge taaki developer
    // actual error ko identify aur debug kar sake.

    if (statusCode >= 500) {

        // Stack available hai toh stack log karo,
        // otherwise error message log karo.
        logger.error(err.stack || err.message);
    }


    // --------------------------------------------------
    // CREATE STANDARD ERROR RESPONSE
    // --------------------------------------------------

    // Har API error ka response structure consistent rahega.
    //
    // success    : Request unsuccessful hai
    // statusCode : HTTP error code
    // message    : Error ka readable description

    const response = {
        success: false,
        statusCode,
        message,
    };


    // --------------------------------------------------
    // INCLUDE STACK TRACE ONLY IN DEVELOPMENT
    // --------------------------------------------------

    // Development environment mein stack trace response
    // mein include karenge taaki debugging easy ho.
    //
    // Stack trace batata hai:
    // - Error kis file mein generate hua
    // - Kis line par generate hua
    // - Kaun-kaun se functions call hue
    //
    // Production mein stack trace client ko nahi bhejenge.

    if (config.env === "development") {
        response.stack = err.stack;
    }


    // --------------------------------------------------
    // SEND FINAL HTTP RESPONSE
    // --------------------------------------------------

    // res.status() HTTP response ka status code set karta hai.
    // .json() JavaScript object ko JSON response mein send karta hai.
    //
    // return ensure karta hai ki function execution yahin stop ho.

    return res.status(statusCode).json(response);
};


// ======================================================
// 3. EXPORT MIDDLEWARES
// ======================================================

// Dono middlewares export kar rahe hain taaki app.js
// mein import aur register kar sakein.

module.exports = {
    errorConverter,
    errorHandler,
};
