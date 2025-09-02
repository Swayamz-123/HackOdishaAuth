import nodemailer from "nodemailer";

// Nodemailer transporter setup. 
// It uses environment variables for security.
const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Use false for port 587 with STARTTLS
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASS,
    },
});

export default transporter;