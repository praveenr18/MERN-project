const express = require("express")
const cors = require("cors")


const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const errorhandlingmiddleware = require("./middleware/errrorhandlingmiddleware")

const app = express()
const allowedorigin = [
    " http://localhost:5173 " ,
    "https://mern-project-beta-five.vercel.app"

]
const corsOptions = {
    origin: function(origin,callback){
        if(!origin){
            return callback(null,true)
        }
        if(allowedorigins.includes(origin)){
            callback(null,true);
        }
        else{
            callback(new Error("Not allowed by CORS"))
        }
    },
    method : ["GET","POST","PUT","DELETE","PATCH"],
    allowedHeaders:["Content-Type","Authorization"]

    
}


app.use(cors())
app.use(express.json())

app.use("/api/users", userRoutes);
app.use("/api/users", authRoutes);
app.use(errorhandlingmiddleware)

app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})