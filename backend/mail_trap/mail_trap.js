const dotenv=require("dotenv");
const nodemailer = require("nodemailer");

dotenv.config({ path: "../.env" });
const password="cgct xccn mptb bqwx";
console.log(password)

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "mayankgoyal587@gmail.com",
    pass: password, // app password, not your Gmail password
  },
});



module.exports={transporter}
