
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


userSchema.pre("save",async function(){
    if(!this.isModified("password"))return;
    this.password=await bcrypt.hash(this.password,12);
})


userSchema.methods.comparePassword= async function(userPassword){
  return await bcrypt.compare(userPassword,this.password);
}

userSchema.statics.isEmailTaken = async function (email) {
    const user = await this.exists({ email });

    return !!user;
};


userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    },
});


const User = mongoose.model("User", userSchema);
module.exports = User;
