
const mongoose = require("mongoose");
const bcrypt=require("bcrypt");
const roles = require("../constants/roles");
const userSchema = new mongoose.Schema(
  {
    name: {
      required: true,
      trim: true,
      type: String,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      required: true,
      trim: true,
      type: String,
      lowercase: true,
      unique: true,
    },
    password: {
      required: true,
      select: false,
      type: String,
    },
    role: {
      type: String,
      enum: Object.values(roles),
      default: roles.EMPLOYEE,
      required:true
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
);

//save password while Signup
userSchema.pre("save",async function(){
    if(!this.isModified("password"))return;
    this.password=await bcrypt.hash(this.password,12);
})

//compare password for login
userSchema.methods.comparePassword= async function(userPassword){
  return await bcrypt.compare(userPassword,this.password);
}
//emails exist or not 
userSchema.statics.isEmailTaken = async function (email) {
    const user = await this.exists({ email });

    return !!user;
};

//Configure Mongoose's `toJSON` serialization behavior for the User schema.
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;// Remove the hashed password to prevent exposing credentials
        delete ret.__v;   // Remove Mongoose's internal version key
        return ret;
    },
});


const User = mongoose.model("User", userSchema);
module.exports = User;
