import { User } from "../model/userModel.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { verifyEmail } from "../emailVerify/verifyEmail.js"

export const register = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body

        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            isVerified: false
        })

        // 🔹 Correct email verification token
        const token = jwt.sign(
            {
                id: newUser._id,
                type: "email_verification",
                 
            },
            process.env.SECRET_KEY,
            { expiresIn: "10m" }
        )

        newUser.token = token
        await newUser.save()

        await verifyEmail(token, email)

        return res.status(201).json({
            success: true,
            message: "User registered successfully. Please verify your email."
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
 








export const verify = async (req, res) => {
    console.log("HEADERS:", req.headers)
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(400).json({
                success: false,
                message: "Authorization token missing or invalid"
            })
        }

        const token = authHeader.split(" ")[1]

        let decoded

        try {
            decoded = jwt.verify(token, process.env.SECRET_KEY)
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                return res.status(400).json({
                    success: false,
                    message: "The registration token has expired"
                })
            }

            return res.status(400).json({
                success: false,
                message: "Token verification failed"
            })
        }

        // 🔹 Ensure this token is specifically for email verification
        if (decoded.type !== "email_verification") {
            return res.status(400).json({
                success: false,
                message: "Invalid verification token"
            })
        }

        const user = await User.findById(decoded.id)

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User not found"
            })
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "User already verified"  //that's means token match korace jodi ata dakai
            })
        }

        if (user.token !== token) {
            return res.status(400).json({
                success: false,
                message: "Token mismatch"
            })
        }

        user.isVerified = true
        user.token = null

        await user.save()

        return res.status(200).json({
            success: true,
            message: "Email verification successful"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}




   
export const reVerify = async (req,res)=>{
    try {
        const {email} = req.body
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }
       
       
        const token = jwt.sign({ id: user._id, type: "email_verification" } , process.env.SECRET_KEY , {expiresIn:"10m"})
       await verifyEmail(token ,email) //send email here
       user.token = token
       await user.save()
       return res.status(200).json({
        success:true,
        message:"Verfication email sent again Successfully!",
        token:user.token
       }) 
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"verification email micmatch"
        })
    }
}



 
// export const  login = async (req,res)=>{
//    try {
//         const {email , password} = req.body
//         if( !email ||  !password){
//             return res.status(400).json({
//                 success:true,
//                 message:"All fields are required"
//             })
//         }
//       const existingUser = await User.findOne({email})
//       if(!existingUser){
//         return res.status(400).json({
//             success:false,
//             message:"User not exist"
//         })
//       }  
//          const isPasswordValid = await bcrypt.compare(password , existingUser.password);
//            id(!isPasswordValid){
//             return res.status(400).json({
//                 success:false,
//                 message:"Invalid cerdential"
//             })
//            }
//          if(existingUser.isVerified === false){
//             return res.status(400).json({
//                success:false,
//                message:"Verify your account than login"
//             })
//          }  

//          //gnerate token
//          const accessToken = jwt.sign({id:existingUser._id} ,process.env.SECRET_KEY, {expiresIn:"10d"})
//          const refreshToken = jwt.sign({id:existingUser._id} ,process.env.SECRET_KEY, {expiresIn:"30d"})
//       existingUser.isLog

//    } catch (error) {
//        res.status(500).json({
//         success:false,
//         message:error.message
//        })
//    } 
// }