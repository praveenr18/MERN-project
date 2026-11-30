const User = require("../models/user")

const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body
        if (!name || !email || !password || !age) {
            return res.status(400).json({
                success: false,
                message: "All fields are Required"
            })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                exist: true,
                message: "User already exists",
                data: email
            })

       
        }

        const data = new User({
            name,
            email,
            password,
            age
        })

        await data.save()
        return res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginuser=async(req,res)=>{
    const [email,password]=req.body;
    const user=await User.findone({email})
    if(!User){
        return res.status(400).json({
            sucess:false,
            message:"no user id found"
        })
    }

    if(user.password!=password){
        return res.status(400).json({
            sucess:false,
            message:"password is wrong"

        })
}
res.status(200).json({
    success:true,
    message:"Login success"
})
}



module.exports = {registerUser}