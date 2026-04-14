const transactionModel = require('../models/transaction.model.js');
const ladgerModel = require('../models/ledger.model.js');
const emailService = require('../services/email.service.js');
const accountModel = require('../models/account.model.js');
const mongoose = require("mongoose");
const ledgerModel = require('../models/ledger.model.js');
const userModel = require('../models/user.model.js');



async function createTransaction(req, res) {
    const { FromAccount, ToAccount, amount, idempotencyKey } = req.body;
    // Validate required fields
    if (!FromAccount || !ToAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ status: false, message: "FromAccount, ToAccount, amount and idempotencyKey are required" });
    }
    const fromUserAccount = await accountModel.findOne({ _id: FromAccount,});

    const toUserAccount = await accountModel.findOne({ _id: ToAccount,});

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({ status: false, message: "FromAccount or ToAccount not found" });
    }

    // validate idompotency key
    const isTransactionAlreadyExists = await transactionModel.findOne({ idempotencyKey });

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "completed"){
            return res.status(200).json({ status: true, message: "Transaction already completed", transaction: isTransactionAlreadyExists });
        }

        if(isTransactionAlreadyExists.status === "pending"){
            return res.status(200).json({ status: true, message: "Transaction is pending"});
        }

        if(isTransactionAlreadyExists.status === "failed"){
            return res.status(500).json({ status: false, message: "Transaction already failed"});
        }

        if(isTransactionAlreadyExists.status === "Reversed"){
            return res.status(500).json({status: false, message: "Transaction was Reversed, please try again"});
        }

        // check Account Status

        if(fromUserAccount.status !== "active" || toUserAccount.status !== "active"){
            return res.status(400).json({ status: false, message: "FromAccount or ToAccount is not active" });
        }
}
 // derive sender balance from ledger
 const balance = await fromUserAccount.getBalance()

    if(balance < amount){
        return res.status(400).json({
            message: `Insufficient Balance . Current Balance is ${balance}. Requested amount is ${amount}`
        })
    }

 // create Transaction (pending)

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        
        FromAccount,
        ToAccount,
        amount,
        idempotencyKey,
        status:"pending"
    },)

      const debitLedgerEntry = await ledgerModel.create([{
        
        account : FromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "debit"
    }], { session })

    await (()=>{
        return new promise((resolve)=>setTimeout(resolve,1000))
    })



    const creditLedgerEntry = await ledgerModel.create([{
        
        account : ToAccount,
        amount: amount,
        transaction: transaction._id,
        type: "credit"
    }], { session })

    transaction.status = "completed";
    await transaction.save({session})


    await session.commitTransaction()
    session.endSession()


    // send Email notification

    await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, ToAccount)
    return res.status(200).json({status: true, Message: "Transaction completed Sucessfully", transaction: transaction})
    



}

async function createInitialFundsTransaction(req,res){
    const {ToAccount,amount,idempotencyKey} = req.body;

    if(!ToAccount || !amount || !idempotencyKey ){
        return res.status(400).json({status: false , message: "toAccount, amount and idempotencykey are required"})
    }

    const toUserAccount = await userModel.findOne({_id: ToAccount})

    if(!toUserAccount){
        return res.status(400).json({
            status: false, message:"Invalid ToAccount"
        })
    }

    const fromUserAccount = await userModel.findOne({
        user : req.user._id
    })

    if (!fromUserAccount){
        res.status(400).json({status: false , message: "System User Account do no find"})
    }

    const session = await mongoose.startSession()
    session.startSession()

    const transaction = new transactionModel({
        FromAccount: fromUserAccount._id,
        ToAccount,
        amount,
        idempotencyKey,
        status: "pending"
    })


    const debitLedgerEntry = await ledgerModel.create([{
        
        account : fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "debit"
    }], { session })



    const creditLedgerEntry = await ledgerModel.create([{
        
        account : toUserAccount,
        amount: amount,
        transaction: transaction._id,
        type: "credit"
    }], { session })

    await transactionModel.findOneAndUpdate(
        {_id: transaction._id},
        {status: "completed"},
        {session}
    )

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({status: true, message:"The initial fund transaction is completed"})

    
}


module.exports = { createTransaction, createInitialFundsTransaction };