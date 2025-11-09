const jwt=require("jsonwebtoken")

const verifytoken=(req,res,next)=>{

    const token =req.cookies.token

    if(!token){
        return res.status(401).json({
            success:false,
            message:"Unauthorized no token provided"
        })
    }

    try {

        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        if(!decoded){
            return res.status(401).json({
                success:false,
            })
        }
        req.userID = decoded.user_id; 

        next()
    }
     catch (error) {

        console.log("Error in verification token :- ",error)

        res.status(500).json({
            success:false,
            message:"Server Error"
        })


    }
}

module.exports={verifytoken}