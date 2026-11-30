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

/**
 * @openapi
 * /api/transactions:
 *   get:
 *     tags:
 *       - Transactions
 *     summary: Get all the transactions (newest first)
 *     parameters:
 *       - in: query
 *         name: bookId
 *         schema:
 *           type: string
 *       - in: query
 *         name: borrowerId
 *         schema:
 *           type: string
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *           enum: [lend, return]
 *     responses:
 *       200:
 *         description: Success, return all the transactions in array
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/TransactionDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   post:
 *     tags:
 *       - Transactions
 *     summary: Create a lend or return transaction
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateTransactionDto"
 *     responses:
 *       201:
 *         description: Created new transaction
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/TransactionDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       409:
 *         $ref: "#/components/responses/Conflict"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/transactions/{id}:
 *   get:
 *     tags:
 *       - Transactions
 *     summary: Get a transaction by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success, return the transaction
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/TransactionDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   patch:
 *     tags:
 *       - Transactions
 *     summary: Update a transaction note by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateTransactionDto"
 *     responses:
 *       200:
 *         description: Successfully updated the transaction
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/TransactionDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   delete:
 *     tags:
 *       - Transactions
 *     summary: Delete a transaction by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Successfully deleted the transaction
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 */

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
