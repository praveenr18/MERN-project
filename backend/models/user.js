const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        require:true,
        trim:true,
        min:[3,"name should minimun 3 letter"]
    },
    email:{
        type:String,
        require:true,
        trim:true,
        lowercase:true
    },
    password:{
         type: String,
        required: true,
        minlength: [8, "Password should be minimum 8 characters"]
    },
    age:{
        type: Number,
        required: true,
        min: [18, "Age must be at least 18"]

    }
    
    
    
})

module.exports = mongoose.model("User", userSchema);