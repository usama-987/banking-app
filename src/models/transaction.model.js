const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    FromAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Transaction must be associated with a from account"],
        index: true
    },
    ToAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Transaction must be associated with a to account"],
        index: true
    },
    status:{
        type: String,
        enum: { values: ["pending", "completed", "failed", "Reversed"], message: "status must be either pending, completed or failed" },
        default: "pending",
    },
    amount:{
        type: Number,
        required: [true, "Amount is required to create a transaction"],
        min: [0, "Amount must be a positive number"]
    },
    idempotencyKey:{
        type: String,
        required: [true, "Idempotency key is required to create a transaction"],
        unique: true,
        index: true
    }
},{timestamps:true
})

const transactionModel = mongoose.model('transaction', transactionSchema);

module.exports = transactionModel;