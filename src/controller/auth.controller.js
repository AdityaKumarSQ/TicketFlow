const { registerUser, loginUser } = require("../services/auth.service");
const ApiResponse = require("../utils/ApiResponse");

const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated.body;

    const signupUser = await registerUser({
      name,
      email,
      password,
    });
    return res
      .status(201)
      .json(new ApiResponse(201, signupUser, "Account created successfully"));
  } catch (error) {
    next(error);
  }
};


const login=async(req,res,next)=>{
    try {
        const {email,password}=req.validated.body;

  const result= await loginUser({
    email,password
  })
 return res
      .status(200)
      .json(new ApiResponse(200, result, "Login successfully"));
    } catch (error) {
        next(error);
    }
}
module.exports = { signup,login};
