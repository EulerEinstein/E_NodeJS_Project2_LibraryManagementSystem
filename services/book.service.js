const { Book, User } = require("../models");
const { pick, pickFilters } = require("../utils/shape");
const { createHttpError } = require("../utils/http-error");

const BOOK_WRITE = ["title", "author"];
const BOOK_FILTERS = ["title", "author", "isAvailable"];

const bookInclude = [
	{ model: User, as: "borrower", attributes: ["id", "username", "email"] },
];

const createNewBook = (body) => {
	return Book.create(pick(body, BOOK_WRITE));
};

const findManyBooks = (searchParam) => {
	return Book.findAll({
		where: pickFilters(searchParam, BOOK_FILTERS),
		include: bookInclude,
	});
};

const findBookById = async (id) => {
	const book = await Book.findByPk(id, { include: bookInclude });
	if (!book) throw createHttpError("Book with specified id does not exist", 404);
	return book;
};

const findOneBook = (searchParam) => {
	return Book.findOne({
		where: pickFilters(searchParam, BOOK_FILTERS),
		include: bookInclude,
	});
};

const findBookByIdAndUpdate = async (id, body) => {
	const book = await findBookById(id);
	const updates = pick(body, BOOK_WRITE);
	for (const key of Object.keys(updates)) {
		book[key] = updates[key];
	}
	await book.save();
	return book;
};

const findBookByIdAndDelete = async (id) => {
	const book = await findBookById(id);
	await book.destroy();
	return book;
};

module.exports = {
	createNewBook,
	findBookById,
	findOneBook,
	findManyBooks,
	findBookByIdAndUpdate,
	findBookByIdAndDelete,
};
