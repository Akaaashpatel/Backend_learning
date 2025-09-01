import dotenv from "dotenv";
import connectDB from "./db/Connection.js";
import { app } from "./app.js";

dotenv.config({ path: "./.env" });

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`✅ Server is running at http://localhost:${process.env.PORT || 8000}`);
      // console.log(process.env.MONGODB_URI)
    });
  })
  .catch((err) => {
    console.log("❌ MongoDB connection failed!", err);
  });





  


// import express from "express"
// const app= express()

// (async()=>{
//     try{
// await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
// app.on("error",(error)=>{
//     console.log("Error",error);
//     throw error;
// })

// app.listen(process.env.PORT,()=>{
// console.log(`app is listening on the ${process.env.PORT}`  );
// })


//     }catch{
//         console.log("Error:", error);
//         throw err
//     }

// })()