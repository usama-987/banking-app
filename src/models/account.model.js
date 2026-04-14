const mongoose = require('mongoose');
const ledger = require('../models/ledger.model');
const ledgerModel = require('../models/ledger.model');


const accountSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: [true, "Account must be associated with a user"],
        index: true
    },
    status:{
        type: String,
        enum: ["active", "inactive", "closed"], message: "status must be either active, inactive or closed",
        default: "active",
    },
    currency:{
        type: String,
        required: [true, "Currency is required to create an account"],
        default: "PKR",
    },
},{timestamps:true})

// compound index to ensure a user can have only one active account at a time
accountSchema.index({user: 1, status: 1});

accountSchema.methods.getBalance = async function(){
    const balanceData = await ledgerModel.aggregate([
        {$match :{account: this._id}},
        {$group : {_id: null,
            totalDebit:{
                $sum:{
                    $cond:[{$eq:['$type','debit']},"$amount",0]
                }
            },
            totalCredit:{
                $sum:{
                    $cond: [{$eq:['$type','credit']},"$amount",0]
                }
            }
        } },
        {
            $project :{
                _id:0,
                balance:{ $subtract: ["$totalcredit","$totaldebit"]}
            }
        }


    ]) 

    if(balanceData.length===0){
        return 0
    }

    return balanceData[0].balance
}



const accountModel = mongoose.model('account', accountSchema);

module.exports = accountModel;