
import nodemailer from 'nodemailer'
import 'dotenv/config'
import { User } from "../model/userModel.js";    



//this token & email comes from userController > register funciton
export const verifyEmail = async (token, email) => {

          const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                              user: process.env.MAIL_USER,
                              pass: process.env.MAIL_PASS
                    },
                    tls: {
                              rejectUnauthorized: false
                    }
          });

          const mailConfigurations = {
                    from: process.env.MAIL_USER,
                    to: email,
                    subject: 'Email Verification',
                    text: `Verify link: http://localhost:5173/verify/${token}`  //frontend url
          };

          try {
                    const info = await transporter.sendMail(mailConfigurations);
                    console.log("Email sent:", info.response);
          } catch (error) {
                    console.log("MAIL ERROR:", error);
                    throw error;
          }
};




