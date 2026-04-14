const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
    account:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Ledger must be associated with an account"],
        index: true,
        immutable: true // once a ledger entry is created for an account, it should not be changed to point to a different account
    },
    amount:{
        type: Number,
        required: [true, "Amount is required to create a ledger entry"],
        immutable: true,
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'transaction',
        required: [true, "Ledger must be associated with a transaction"],
        index: true,
        immutable: true
    },
    type:{
        type: String,
        enum: { values: ["debit", "credit"], message: "type must be either debit or credit" },
        required: [true, "Type is required to create a ledger entry"],
        immutable: true
    }

})


function preventledgerModification() {
    throw new Error("Ledger entries cannot be modified once created");
}


ledgerSchema.pre("findOneAndUpdate", preventledgerModification);
ledgerSchema.pre("updateOne", preventledgerModification);
ledgerSchema.pre("updateMany", preventledgerModification);
ledgerSchema.pre("DeleteMany", preventledgerModification);
ledgerSchema.pre("remove", preventledgerModification);
ledgerSchema.pre("deleteOne", preventledgerModification);
ledgerSchema.pre("findOneAndDelete", preventledgerModification);
ledgerSchema.pre("findOneAndReplace", preventledgerModification);

const ledgerModel = mongoose.model('ledger', ledgerSchema);

module.exports = ledgerModel;