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

/**
 * @openapi
 * /api/books:
 *   get:
 *     tags:
 *       - Books
 *     summary: Get all the books
 *     parameters:
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *       - in: query
 *         name: isAvailable
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Success, return all the books in array
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/BookDto"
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
 *       - Books
 *     summary: Create a new book
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateBookDto"
 *     responses:
 *       201:
 *         description: Created new book
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BookDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/books/{id}:
 *   get:
 *     tags:
 *       - Books
 *     summary: Get a book by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success, return the book
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BookDto"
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
 *       - Books
 *     summary: Update a book by id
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
 *             $ref: "#/components/schemas/UpdateBookDto"
 *     responses:
 *       200:
 *         description: Successfully updated the book
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BookDto"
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
 *       - Books
 *     summary: Delete a book by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Successfully deleted the book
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
 * /api/books/{id}/lend:
 *   patch:
 *     tags:
 *       - Books
 *     summary: Lend a book to a user, or mark it as returned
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
 *             $ref: "#/components/schemas/LendBookDto"
 *     responses:
 *       200:
 *         description: Book updated and transaction stored
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/LendResultDto"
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
 */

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
