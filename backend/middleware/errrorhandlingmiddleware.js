const errorhandlingmiddleware = (err,req,res,next)=>{
    const statuscode = err.statuscode || 500;
    res.status(statuscode).json({
        success : false,
        message:err.message || "internal server error"
        

    })
}
module.exports = errorhandlingmiddleware