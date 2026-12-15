const express=require("express");
const {getMe}= require("../../controller/user.controller");
const protect=require("../../middleware/auth");
const router=express.Router();


router.get("/me", protect, getMe);
console.log("protect:", typeof protect);
console.log("getMe:", typeof getMe);
module.exports =router;