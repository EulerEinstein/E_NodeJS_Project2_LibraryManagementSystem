const asyncHandler = require("express-async-handler");
const {
	findManyTransactions,
	findTransactionById,
	updateTransaction,
	deleteTransaction,
	lendOrReturnBook,
} = require("../services/transaction.service");

const getTransactionsHandler = asyncHandler(async (req, res) => {
	const transactions = await findManyTransactions({ ...req.query });
	res.status(200).json(transactions);
});

const getTransactionHandler = asyncHandler(async (req, res) => {
	const transaction = await findTransactionById(req.params.id);
	res.status(200).json(transaction);
});

const createTransactionHandler = asyncHandler(async (req, res) => {
	const result = await lendOrReturnBook({
		bookId: req.body.bookId,
		action: req.body.action,
		borrowerId: req.body.userId,
		processedById: req.user.id,
		note: req.body.note,
	});
	res.status(201).json(result.transaction);
});

const updateTransactionHandler = asyncHandler(async (req, res) => {
	const transaction = await updateTransaction(req.params.id, req.body);
	res.status(200).json(transaction);
});

const deleteTransactionHandler = asyncHandler(async (req, res) => {
	await deleteTransaction(req.params.id);
	res.status(204).end();
});

module.exports = {
	getTransactionsHandler,
	getTransactionHandler,
	createTransactionHandler,
	updateTransactionHandler,
	deleteTransactionHandler,
};
