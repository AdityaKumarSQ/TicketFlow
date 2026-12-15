const express=require("express");

const ApiResponse=require("../../utils/ApiResponse");
const router=express.Router();

router.get("/health",(req,res)=>{
  res.status(200).json(
    new ApiResponse(200, { status: "UP" }, "Server is running")
);
})


module.exports=router;


