const express=require("express");
// const authRoute=require("../V1/auth.route");
const authRoute = require("./auth.route");
const ApiResponse=require("../../utils/ApiResponse");
const router=express.Router();


router.get("/health",(req,res)=>{
  res.status(200).json(
    new ApiResponse(200, { status: "UP" }, "Server is running")
);
})
router.use("/auth",authRoute);

module.exports=router;


