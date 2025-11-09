

const express =require("express");
const { signup, login, logout, verify_email, forgot_password, resetpassword, checkauth } = require("../controllers/authcontroller");
const { verifytoken } = require("../middleware/verifyToken");
const router=express.Router();

router.get("/check-auth",verifytoken,checkauth)

router.post("/signup",signup)

router.post("/login",login)

router.post("/logout",logout)

router.post("/verify-email",verify_email)

router.post("/forgot-password",forgot_password)

router.post("/reset-password/:token",resetpassword)


module.exports=router