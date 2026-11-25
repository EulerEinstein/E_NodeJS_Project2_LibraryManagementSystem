const asyncHandler = require("express-async-handler");
const {
	createNewBook,
	findManyBooks,
	findBookById,
	findBookByIdAndUpdate,
	findBookByIdAndDelete,
} = require("../services/book.service");
const { lendOrReturnBook } = require("../services/transaction.service");

const createBookHandler = asyncHandler(async (req, res) => {
	const book = await createNewBook(req.body);
	res.status(201).json(book);
});

const getManyBooksHandler = asyncHandler(async (req, res) => {
	const books = await findManyBooks({ ...req.query });
	res.json(books);
});

const getBookHandler = asyncHandler(async (req, res) => {
	const book = await findBookById(req.params.id);
	res.status(200).json(book);
});

const updateBookHandler = asyncHandler(async (req, res) => {
	const book = await findBookByIdAndUpdate(req.params.id, req.body);
	res.status(200).json(book);
});

const deleteBookHandler = asyncHandler(async (req, res) => {
	await findBookByIdAndDelete(req.params.id);
	res.status(204).end();
});

const bookLendingHandler = asyncHandler(async (req, res) => {
	const result = await lendOrReturnBook({
		bookId: req.params.id,
		action: req.body.action,
		borrowerId: req.body.userId,
		processedById: req.user.id,
		note: req.body.note,
	});
	res.status(200).json(result);
});

module.exports = {
	createBookHandler,
	getManyBooksHandler,
	getBookHandler,
	updateBookHandler,
	deleteBookHandler,
	bookLendingHandler,
};
