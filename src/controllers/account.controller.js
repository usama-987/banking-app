const accountModel = require('../models/account.model.js');


async function createAccountController(req, res) {
    user=req.user;

    const account = await accountModel.create({
        userId: user._id,
    })
    res.status(201).json({ status: true, message: "Account created successfully", account });
}

async function getUserAccountsController(req,res){
    
    const accounts = await accountModel.find({userId: req.user._id})
    res.status(200).json({
        status: true,
        accounts: accounts
    })
}

async function getAccountBalanceController(req,res){

    const {accountID} = req.params;

    const account = await accountModel.findOne({
        _id: accountID,
        userId: req.user._id
    })

    if(!account){
        return res.status(400).json({
            status: false,
            message: "Account not found"
        })
    }

    const balance = await account.getBalance();

    res.status(200).json({
        accountID: account._id,
        balance: balance
    })
}

module.exports = { createAccountController , getUserAccountsController, getAccountBalanceController};