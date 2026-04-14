const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require('../models/blacklist.model')

async function authMiddleware(req, res, next){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ status: false, message: "Unauthorized, token is missing" });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({token})

    if (isBlacklisted){
        return res.status(401).json({
            message: "Unauthorized access, Token is invalid"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.userId);
        req.user = user; // Attach user to request object
        return next(); 
    } catch (err){
        return res.status(401).json({ status: false, message: "Unauthorized" });
    }
}

async function authSystemUserMiddleware(req,res,next){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ status: false, message: "Unauthorized, token is missing" });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({token})

    if (isBlacklisted){
        return res.status(401).json({
            message: "Unauthorized access, Token is invalid"
        })
    }
     try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.userId).select("+systemUser");
        if(!user.systemUser){
            return res.status(403).json({message: "Forbidden access, not a system User"})
        }
        req.user = user;
        return next();

    } catch (err){
        return res.status(401).json({ status: false, message: "Unauthorized" });
    }
}

module.exports = {authMiddleware , authSystemUserMiddleware};