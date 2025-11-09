const bcrypt=require("bcryptjs");
const crypto=require("crypto")
const { generateVerificationToken } = require("../utils/generateVerficationcode");
const { User } = require("../models/user_model");
const { generateTokenandSetCookie } = require("../utils/generatetokenandsetCookies");
const { sendVerificationEmail, sendWelcomeEmail, sendPasswordResetEmail, sendResetSuccessfullEmail } = require("../mail_trap/email");


const signup= async(req,res)=>{
    const {email,password,name}=req.body;
    try {

        if(!email || !password || !name){
            throw new Error("ALL Fields are required")
        }
        
        const userALreadyexist=await User.findOne({email})
        
        if(userALreadyexist){
            return res.status(400).json({
                success:false,
                message:"User already Exist"
            })
        }

        const hashedpassword =await bcrypt.hash(password,10);   
        const verificationToken=generateVerificationToken();

        

        const user=new User({
            email,
            password:hashedpassword,
            name,
            verificationToken,
            verificationTokenExpiresAt:Date.now()+24*60*60*1000
        })

        await user.save();
       
        generateTokenandSetCookie(res,user._id)

        res.status(201).json({
            success:true,
            message:"User Created Successfully",
            user:{
                ...user._doc,
                password:undefined,
            },
        })

        await sendVerificationEmail(user.email,verificationToken)
    } catch (error) {
        // res.send("hi")
        return res.status(400).json({
            success:false,
            message:error.message
        })
    }
}

const login =async(req,res)=>{
    const {email,password}=req.body;

    try {
        const user=await User.findOne({email})

        if(!user){
            return res.status(400).json({
                success:false,
                message:"Invalid Creditentials"
            })
        }

        const isPasswordValid=await bcrypt.compare(password,user.password)

        if(!isPasswordValid){
            return res.status(400).json({
                success:false,
                message:"Invalid Credentials"
            })
        }
        generateTokenandSetCookie(res,user._id)

        user.lastlogin=new Date();
        await user.save();

        res.status(200).json({
            success:true,
            message:"Logged in Successfully",
            user:{
                ...user._doc,
                password:undefined
            }
        });
    } catch (error) {

        console.log("Error in login",error);
        res.status(400).json({
            success:false,
            message:error.message
        })
    }
}

const logout=async(req,res)=>{
    res.clearCookie("token");
    res.status(200).json({
        success:true,
        message:"logeed out Successfully"
    })
}

const verify_email=async(req,res)=>{

   const {code}=req.body;

   try {
    const user=await User.findOne({
        verificationToken:code,
        verificationTokenExpiresAt:{$gt:Date.now()}

    })

    if(!user){
        return res.status(400).json({
            success:false,
            message:"Invalid or expired verification code"
        })
    }

    user.isVerified=true;
    user.verificationToken=undefined
    user.verificationTokenExpiresAt=undefined

    await user.save();

    await sendWelcomeEmail(user.email,user.name);

    res.status(200).json({
        success:true,
        message:"Email Verified Successfully",
        user:{
            ...user._doc,
            password:undefined
        }
    })

   } catch (error) {

    console.log("error in verify email",error)

    res.status(500).json({
        success:false,
        message:"Server error"
    })

    res.status()
   }

}

const forgot_password=async(req,res)=>{
    const {email}=req.body;
    try {

        const user=await User.findOne({email});

        if(!user){
            return res.status(200).json({
                success:false,
                message:"User not found"
            })
        }

        const resettoken=crypto.randomBytes(20).toString("hex")
        const resetTokenexpiresat=Date.now()+1*60*60*1000;

        user.resetPasswordToken=resettoken
        user.resetPasswordExpiresAt=resetTokenexpiresat

        console.log(user.resetPasswordToken)
        console.log(user.resetPasswordExpiresAt)

        await user.save()

        await sendPasswordResetEmail(user.email,`${process.env.CLIENT_URL}/reset-password/${resettoken}`)

        res.status(200).json({
            success:true,
            message:"Password Reset Link Sent to your Email"
        })

    } 
    catch (error) {
        console.log("Error in forgot password",error)
        res.status(400).json({
            success:false,
            message:error.message
        })
    }
}

const resetpassword=async(req,res)=>{
    try {
        const {token}=req.params;
        const {password}=req.body;

        const user=await User.findOne({
            resetPasswordToken:token,
            resetPasswordExpiresAt:{$gt:Date.now()}
        })
        
        if(!user){
            return res.status(400).json({
                success:false,
                message:"Invalid or expired reset token"
            })
        }

        const hashedpassword=await bcrypt.hash(password,10)

        user.password=hashedpassword;
        user.resetPasswordToken=undefined

        user.resetPasswordExpiresAt=undefined

        await user.save();

        await sendResetSuccessfullEmail(user.email)

        return res.status(200).json({
            success:true,
            message:"Password Reset Successfully"
        })
    } 

    catch (error) {

        console.log("Error in reset password",error)

        res.status(400).json({
            success:false,
            message:error.message
        });
    }
}

const checkauth= async(req,res)=>{

    try {

        const user=await User.findById(req.userID).select("-password")

        if(!user){

            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        return res.status(200).json({
            ...user._doc,
            password:undefined
        })
    } catch (error) {
        console.log("Error in checkauth",error);
        res.status(400).json({
            success:false,
            message:error.message
        })
    }

}

module.exports={login,signup,logout,verify_email,forgot_password,resetpassword,checkauth}