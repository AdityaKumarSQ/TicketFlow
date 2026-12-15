
const express=require("express");
const { signup, login } = require("../../controller/auth.controller");
const validate = require("../../middleware/validate");
const { registerSchema, loginSchema } = require("../../validations/auth.validation");
const protect=require("../../middleware/auth");


const router=express.Router();

router.post("/register",validate(registerSchema),signup);
router.post("/login",validate(loginSchema),login);


module.exports=router;