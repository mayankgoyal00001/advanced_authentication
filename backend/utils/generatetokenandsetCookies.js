const jwt =require("jsonwebtoken");

const generateTokenandSetCookie=(res,user_id)=>{
    const token=jwt.sign({user_id},process.env.JWT_SECRET,{
        expiresIn:"7d" 
    });
    
    res.cookie("token",token,{
        httponly:true,
        secure:process.env.NODE_ENV==="production",
        sameSite:"strict",
        maxAge:7*24*60*60*1000,
        
    });


    return token;
}

module.exports={generateTokenandSetCookie}