const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service')
const tokenBlackListModel = require('../models/blacklist.model');

async function userRegisterController(req,res){

    const {email, name, password} = req.body;

    const isExist = await userModel.findOne({email:email});

    if(isExist){
        return res.status(422).json({message:"User Already Exist with this Email",status:"failed faied"});
    }

    const user = await userModel.create({
        email,
        name,
        password
    })

    const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET, {expiresIn:"3d"});
    res.cookie("token", token);

    res.status(201).json({message:"User Registered Successfully",status:"success", user:{
        name:user.name,
        email:user.email,
        _Id:user._id
    }});

    await emailService.sendRegisterEmail(user.email,user.name);

}

async function userLoginController(req,res){

    const {email, password} = req.body;
    const user = await userModel.findOne({email}).select("+password");
    if(!user){
        return res.status(401).json({message:"User Not Found with this Email",status:"failed"});
    }
    
    const isValidPassword = await user.comparePassword(password);

    if(!isValidPassword){
        return res.status(401).json({message:"Invalid Password",status:"failed"});
    }

    const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET, {expiresIn:"3d"});
    res.cookie("token", token);

    res.status(200).json({message:"User Logged In Successfully",status:"success", user:{
        name:user.name,
        email:user.email,
        _Id:user._id
    }});
}

async function userLogoutController(req,res){
    const token = req.cookies.token || req.header.authorization?.split(" ")[1]

    if (!token){
        return res.status(400).json({
            message: "User Sucessfully logout"
        })
    }

    // res.cookie("token","")

    await tokenBlackListModel.create({
        token:token
    })
    res.clearCookie("token");
    res.status(200).json({
        message: " User Logout sucessfully"
    })
}



module.exports = {userRegisterController , userLoginController , userLogoutController};