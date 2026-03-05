import   { mongoose } from "mongoose";

const connectDB = async ()=>{
          try {
             await mongoose.connect(process.env.MONGO_URI) 
             console.log("MongoDB connected Successfully")       
          } catch (error) {
               console.log("MongoDB connected failed:" ,error)     
          }
}

export default connectDB