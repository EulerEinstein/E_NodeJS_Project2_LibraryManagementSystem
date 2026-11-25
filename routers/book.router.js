const { Router } = require("express");
const {
	createBookHandler,
	getManyBooksHandler,
	getBookHandler,
	updateBookHandler,
	deleteBookHandler,
	bookLendingHandler,
} = require("../controllers/book.controller");
const {
	isAuthenticated,
	isLibrarian,
	hasPermission,
} = require("../middleware/access-control.middleware");
const { validateBody, sanitizeQuery, validateParams } = require("../middleware/validate.middleware");

const router = Router();

const bookBody = {
	title: { type: "string", required: true, max: 255 },
	author: { type: "string", required: true, max: 255 },
};

const bookPatch = {
	title: { type: "string", max: 255 },
	author: { type: "string", max: 255 },
};

router.route("/")
	.post(
		isAuthenticated,
		isLibrarian,
		hasPermission("canManageBooks"),
		validateBody(bookBody),
		createBookHandler
	)
	.get(
		isAuthenticated,
		isLibrarian,
		hasPermission("canLendBooks"),
		sanitizeQuery({
			title: { type: "string" },
			author: { type: "string" },
			isAvailable: { type: "boolean" },
		}),
		getManyBooksHandler
	);

router.route("/:id")
	.get(
		isAuthenticated,
		isLibrarian,
		hasPermission("canLendBooks"),
		validateParams("id"),
		getBookHandler
	)
	.patch(
		isAuthenticated,
		isLibrarian,
		hasPermission("canManageBooks"),
		validateParams("id"),
		validateBody(bookPatch, { requireOne: true }),
		updateBookHandler
	)
	.delete(
		isAuthenticated,
		isLibrarian,
		hasPermission("canManageBooks"),
		validateParams("id"),
		deleteBookHandler
	);

router.route("/:id/lend")
	.patch(
		isAuthenticated,
		isLibrarian,
		hasPermission("canLendBooks"),
		validateParams("id"),
		validateBody({
			action: { type: "string", required: true, enum: ["lend", "return"] },
			userId: { type: "string", required: true, format: "uuid" },
			note: { type: "string", max: 500 },
		}),
		bookLendingHandler
	);

module.exports = router;
