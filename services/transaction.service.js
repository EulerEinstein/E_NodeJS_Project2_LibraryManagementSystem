const { db, Book, User, Transaction } = require("../models");
const { pickFilters } = require("../utils/shape");
const { createHttpError } = require("../utils/http-error");

const historyInclude = [
	{ model: Book, attributes: ["id", "title", "author"] },
	{ model: User, as: "borrower", attributes: ["id", "username", "email"] },
	{ model: User, as: "processedBy", attributes: ["id", "username", "email"] },
];

const findManyTransactions = (searchParam) => {
	return Transaction.findAll({
		where: pickFilters(searchParam, ["bookId", "borrowerId", "action"]),
		include: historyInclude,
		order: [["createdAt", "DESC"]],
	});
};

const findTransactionById = async (id) => {
	const record = await Transaction.findByPk(id, { include: historyInclude });
	if (!record) throw createHttpError("Transaction with specified id does not exist", 404);
	return record;
};

const updateTransaction = async (id, body) => {
	const record = await findTransactionById(id);
	if (body.note !== undefined) record.note = body.note;
	await record.save();
	return record;
};

const deleteTransaction = async (id) => {
	const record = await findTransactionById(id);
	await record.destroy();
	return record;
};

const lendOrReturnBook = async ({ bookId, action, borrowerId, processedById, note }) => {
	return db.transaction(async (t) => {
		const book = await Book.findByPk(bookId, {
			transaction: t,
			lock: t.LOCK.UPDATE,
		});
		if (!book) throw createHttpError("Book with specified id does not exist", 404);

		const borrower = await User.findByPk(borrowerId, { transaction: t });
		if (!borrower) throw createHttpError("User with specified id does not exist", 404);

		if (action === "lend") {
			if (!book.isAvailable) throw createHttpError("Book is not available", 409);
			book.borrowerId = borrowerId;
			book.isAvailable = false;
		} else {
			if (book.isAvailable) throw createHttpError("Book is not currently lent", 409);
			if (book.borrowerId !== borrowerId) {
				throw createHttpError("Book is lent to a different user", 409);
			}
			book.borrowerId = null;
			book.isAvailable = true;
		}

		await book.save({ transaction: t });
		const record = await Transaction.create({
			action,
			bookId,
			borrowerId,
			processedById,
			note: note || null,
		}, { transaction: t });

		const transaction = await Transaction.findByPk(record.id, {
			include: historyInclude,
			transaction: t,
		});
		const updatedBook = await Book.findByPk(book.id, {
			include: [{ model: User, as: "borrower", attributes: ["id", "username", "email"] }],
			transaction: t,
		});

		return { book: updatedBook, transaction };
	});
};

module.exports = {
	findManyTransactions,
	findTransactionById,
	updateTransaction,
	deleteTransaction,
	lendOrReturnBook,
};
