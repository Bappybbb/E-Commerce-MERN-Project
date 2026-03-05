import express from "express";
import 'dotenv/config'
import connectDB from "./database/db.js";
import userRoutes from './routes/userRoutes.js'

const app = express();
const PORT = process.env.PORT  
 //middleware
app.use(express.json())

 //http://localhost:3000/api/v1/user/register
app.use('/api/v1/user' ,  userRoutes)


 



 


app.listen(PORT , ()=>{
          connectDB()
          console.log(` server is connected at port ${PORT}`)
})