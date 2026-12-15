const joi=require("joi");


const registerSchema = {
  body: Joi.object().keys({
    email: Joi.string().required().email().trim().lowercase(),
    password: Joi.string().required().min(8).max(72, "utf8"),
    name: Joi.string().required().trim().min(2).max(50),
    role: Joi.forbidden(),
    isActive: Joi.forbidden(),
  }),
};


const loginSchema = {
  body: Joi.object().keys({
 email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().required(),
  }),
};



module.exports={registerSchema,loginSchema}