const {Router} = require('express');
const authMiddleware = require('../middleware/auth.middleware.js');
const transactionController = require('../controllers/transaction.controller.js')


const TransactionRoutes = Router();



TransactionRoutes.post("/", authMiddleware.authMiddleware, transactionController.createTransaction);

TransactionRoutes.post("/system/initial-funds", authMiddleware.authSystemUserMiddleware , transactionController.createInitialFundsTransaction)

module.exports = TransactionRoutes;