const { Router } = require("express");
const {
	getTransactionsHandler,
	getTransactionHandler,
	createTransactionHandler,
	updateTransactionHandler,
	deleteTransactionHandler,
} = require("../controllers/transaction.controller");
const {
	isAuthenticated,
	isLibrarian,
	hasPermission,
} = require("../middleware/access-control.middleware");
const { sanitizeQuery, validateBody, validateParams } = require("../middleware/validate.middleware");

const router = Router();

const librarian = [isAuthenticated, isLibrarian, hasPermission("canLendBooks")];

router.route("/")
	.get(
		...librarian,
		sanitizeQuery({
			bookId: { format: "uuid" },
			borrowerId: { format: "uuid" },
			action: { enum: ["lend", "return"] },
		}),
		getTransactionsHandler
	)
	.post(
		...librarian,
		validateBody({
			bookId: { type: "string", required: true, format: "uuid" },
			action: { type: "string", required: true, enum: ["lend", "return"] },
			userId: { type: "string", required: true, format: "uuid" },
			note: { type: "string", max: 500 },
		}),
		createTransactionHandler
	);

router.route("/:id")
	.get(...librarian, validateParams("id"), getTransactionHandler)
	.patch(
		...librarian,
		validateParams("id"),
		validateBody({ note: { type: "string", required: true, max: 500 } }),
		updateTransactionHandler
	)
	.delete(...librarian, validateParams("id"), deleteTransactionHandler);

module.exports = router;
