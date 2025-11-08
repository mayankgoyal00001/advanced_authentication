const { response } = require("express");
const { VERIFICATION_EMAIL_TEMPLATE, WelcomeEmail } = require("./emailTemplate");
const { transporter } = require("./mail_traP.JS");


const sendVerificationEmail=async(email,verificationtoken)=>{

    try {

        const mailOptions = {
        from: "mayankgoyal587@gmail.com",
        to: email,
        subject: "Verify Your Email",
        html:VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}",verificationtoken),
        };


        transporter.sendMail(mailOptions, (err, info) => {
          if (err) console.error("❌ Error:", err);
          else console.log("✅ Email sent:", info.response);
        });

        console.log("Email Sent Successfully:- ",response);

    } 
    catch (error) {
        console.log(`Error sending verification :- `,error)
        throw new Error(`Error Sending verification email: ${error}`)
    }

}

const sendWelcomeEmail=async(email,name)=>{
        try {
            const mailOptions = {
            from: "mayankgoyal587@gmail.com",
            to: email,
            subject: "Welcome to our app",
            html:WelcomeEmail.replace("{name}",name).replace("{email}",email),
            };


            transporter.sendMail(mailOptions, (err, info) => {
            if (err) console.error("❌ Error:", err);
            else console.log("✅ Email sent:", info.response);
            });  
        } catch (error) {
            console.log(`Error sending Welcome Email :- `,error)
            throw new Error(`Error Sending Welcome email: ${error}`)
        }


        console.log("Welcome Email Sent Successfully:- ",response);
}

module.exports={sendVerificationEmail,sendWelcomeEmail}