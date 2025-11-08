const mongoose =require("mongoose")

 const connectDB=async ()=>{
    try{
        console.log(`Mongo_url :- ${process.env.MONGO_URL}`)
        const conn=await mongoose.connect(process.env.MONGO_URL);
        console.log(`MongoDB connected : ${conn.connection.host}`)
    }
    catch(error){
        console.log("Error Connection to MongoDb",error.message)
        process.exit(1);
    }

}

module.exports={connectDB}