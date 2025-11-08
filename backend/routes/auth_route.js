

const express =require("express");
const { signup, login, logout, verify_email } = require("../controllers/authcontroller");
const router=express.Router();

router.post("/signup",signup)

router.post("/login",login)

router.post("/logout",logout)

router.post("/verify-email",verify_email)

module.exports=router