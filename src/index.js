// Import dotenv for environment variable management
// require('dotenv') .config({path : './env'})  //more improved   ek taraf require aur ek taraf import code ki consistency ko kharab karta hai
import dotenv from "dotenv"   //alternate import then config
import  app  from "./app.js";

// Import database connection function
import connectDB from "./config/database.js";

// Configure dotenv to load environment variables from ./env file
dotenv.config({
    path: './env',
    quiet:true
})

// Connect to database and start server
connectDB()   //to connectdb   async function always return a promise chahe return ho ya na ho wo automatic sabko promise me wrap kar deta hai on calling we will get a promise
// Handle successful database connection
.then(()=>{
    // Start Express server after successful database connection
    app.listen(process.env.PORT || 8000,()=>{   //database connect toh ho gya par app ne listen karna chalu nhi kiya //kuch nhi mila toh 8000 use kar lo
        // Log server start message with port number
        console.log(`Server is runnning at port : ${process.env.PORT}`);
        
    })
})

.catch((err)=>{
    
    console.log("mongodb connection failed !!!" , err);
    
})





