const bcrypt=require("bcryptjs");
const { generateVerificationToken } = require("../utils/generateVerficationcode");
const { User } = require("../models/user_model");
const { generateTokenandSetCookie } = require("../utils/generatetokenandsetCookies");
const { sendVerificationEmail, sendWelcomeEmail } = require("../mail_trap/email");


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
module.exports={login,signup,logout,verify_email}