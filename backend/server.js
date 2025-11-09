const express =require("express");
const {connectDB}=require("./db/connectDB")
const authRoutes=require("./routes/auth_route")
const dotenv =require("dotenv");
const cookieparser=require("cookie-parser")

const app=express();
const PORT=process.env.PORT||5000

app.use(express.json()) 
app.use(cookieparser())

dotenv.config();
connectDB();


app.get("/",(req,res)=>{
    res.send("Hello guys")
})

app.use("/api/auth",authRoutes);

app.listen(PORT,()=>{
    console.log(`yeahh My port is running on ${PORT} `)
})