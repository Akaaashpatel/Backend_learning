 import  {asyncHandler} from "../utils/asyncHandler.js"
 import { ApIError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import {UploadOnCloudinary} from "../utils/Cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";

const GenerateAccessTokenAndRefreshToken=async(userId)=>{

    try{
        const user= await User.findById(userId)
        const AccessToken= user.GenerateAccessToken()
        const refreshToken=user.GenerateRefreshToken()

        user.refreshToken=refreshToken
        await user.save({validateBeforeSave:false})

        return {AccessToken,refreshToken}

    }catch(err){
        throw new ApIError(500, "Something went wrong while generating the Access token and Refresh token")
    }
}


const registerUser= asyncHandler(async (req,res)=>{
   //get user details
    const {fullname,email,username, password} =   req.body 
    console.log("fullname:",fullname,
        "email:" ,email, "username:",username,"password:",password);

// validation - not empty
        if(
            [fullname,email,username,password].some((feild)=>feild?.trim()==="")
        ){
            throw new ApIError(400,"All fields are required")
        }


   
   // check if user already exists: username , email
     const ExistedUser =  await User.findOne({
            $or:[{   email  },{username
            }
                ]
        })

        if(ExistedUser){
            throw new ApIError(409,`User with email or Username=${username},${email} is already exists `)
        }


console.log(req.files)
   //upload them to cloudinary , avatar

 const avatarLocalPath= req.files?.avatar[0]?.path

const CoverImaheLocalPath= req.files?.coverImage[0]?.path

if(!avatarLocalPath){
    throw new ApIError(
        400, "Avatr file is required"
    )
}


const avatar= await UploadOnCloudinary(avatarLocalPath)
const coverImage= await UploadOnCloudinary(CoverImaheLocalPath)

if(!avatar){
     throw new ApIError(
        400, "coverImage file is required"
    )

}

const user = await User.create({
    fullname,
    avatar:avatar.url,
    coverImage:coverImage?.url || " ",
    email,
    username: username.toLowerCase(),
    password
    

})

 

const createdUser=User.findById(user._id).select("-password -refreshToken")

if(!createdUser){
    throw new ApIError(500,"Something went wrong while registering new user")
}



   // create user object - create entry in db
   // remove password and refresh token field from response
   // check for user creation
   // return response 
   return res.status(201).json(
    new ApiResponse(200, createdUser,"User Registered Successfully")
   )
   
})

// req.body-> data
const LoginUser= asyncHandler(async(req,res)=>{
    const {username,email,password}=req.body;

console.log(username,email,password);

// checking user input
if(!(username || !email)
){
    throw new ApIError(400, "Username  or email is required")
}

//check existance of user

const user =await User.findOne({
    $or:[{username},{email}]
})


if(!user){
    throw new ApIError(404,"Useer not founnd or exist")
}

const IsPasswordValid=await user.isPasswordCorrect(password)
console.log(IsPasswordValid);


if(!IsPasswordValid){
    throw new ApIError(
        401, "password is incorrect"
    )
}

const {AccessToken,refreshToken}=await GenerateAccessTokenAndRefreshToken(user._id)

const LoggedInUser=await User.findOne(user._id).select("-password -refreshToken")

const options ={
    httpOnly:true,
    secure:true

}

return res
.status(200)
.cookie("accessToken",AccessToken,options)
.cookie("refreshToken",refreshToken,options)
.json(
    new ApiResponse(200,{
        LoggedInUser,AccessToken,refreshToken
    },"User Logged In successfullly")
)
 

})


const LogoutUser =asyncHandler(async(req,res)=>{
   await  User.findByIdAndUpdate(
        req.user._id,{
            $set: {
                refreshToken:undefined
            }
            },
            {
                new:true
            }
        
        
    )
    const options ={
    httpOnly:true,
    secure:true

}
return res 
.status(200)
.clearCookie("accessToken",options)
.clearCookie("refreshToken",options)
.json(new ApiResponse(200,{},"user Logged out"))
})

export {registerUser,LoginUser,LogoutUser }
