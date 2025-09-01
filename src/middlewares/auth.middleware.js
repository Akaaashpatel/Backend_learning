import { ApIError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"

import jwt from "jsonwebtoken"

export const verifyJWT=asyncHandler(async(req,res,next)=>{
  try {
     const token= req.cookies?.accessToken || req.header
     ("Authorization ")?.replace("Bearer ", "")
  
     if(!token){
      throw new ApIError(401, "Unauthorized request")
     }
  
     const decodedTokenjwt=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
  
  const user= await User.findById(decodedTokenjwt?._id).select("-password -refreshToken") 
  
  
  if(!user){
      throw new ApIError(401,"Invalid ACCess Token ")
  }
  req.user=user;
  next()
  } catch (error) {
    throw new ApIError("401",error?.message || "Invalid access Token")
    
  }


})