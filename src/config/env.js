const dotenv = require("dotenv");
const Joi = require("joi");

dotenv.config();

const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),

  PORT: Joi.number()
    .integer()
    .min(1)
    .max(65535)
    .default(8000),

  MONGO_URI: Joi.string().required(),

  JWT_SECRET: Joi.string().min(32).required(),

  JWT_EXPIRES_IN: Joi.string().default("2h"),
}).unknown(true);

const { value, error } = envSchema.validate(process.env, {
  abortEarly: false,
});

if (error) {
  throw new Error(
    `Environment validation failed: ${error.message}`
  );
}

module.exports = {
  env: value.NODE_ENV,
  port: value.PORT,

  mongoose: {
    url: value.MONGO_URI,
  },

  jwt: {
    secret: value.JWT_SECRET,
    expiresIn: value.JWT_EXPIRES_IN,
  },
};