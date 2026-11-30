const Sequelize = require("sequelize");

/**
 * @openapi
 * components:
 *   schemas:
 *     ErrorDto:
 *       type: object
 *       properties:
 *         error:
 *           type: object
 *           properties:
 *             code:
 *               type: integer
 *               default: 404
 *             message:
 *               type: string
 *               default: Book with specified id does not exist
 *   responses:
 *     BadRequest:
 *       description: Bad or unexpected input
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     Unauthorized:
 *       description: User is not logged in
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     Forbidden:
 *       description: Logged in, but not allowed to use this route
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     NotFound:
 *       description: Record with specified id does not exist
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     Conflict:
 *       description: Book is not in the required state (already lent, or not lent)
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     ServerError:
 *       description: Internal server error
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 */
const { bookModel } = require("./book.model");
const { userModel } = require("./user.model");
const { roleModel } = require("./role.model");
const { transactionModel } = require("./transaction.model");
const { DB_HOST, DB_PORT, DB_USER, DB_NAME, DB_PASS } = require("../config/env.config");

const db = new Sequelize({
	host: DB_HOST,
	port: DB_PORT,
	password: DB_PASS,
	username: DB_USER,
	database: DB_NAME,
	dialect: "mysql",
});

const Book = bookModel(db);
const User = userModel(db);
const Role = roleModel(db);
const Transaction = transactionModel(db);

Role.hasMany(User, { foreignKey: "roleId" });
User.belongsTo(Role, { foreignKey: "roleId" });

User.hasMany(Book, { foreignKey: "borrowerId", as: "borrowedBooks" });
Book.belongsTo(User, { foreignKey: "borrowerId", as: "borrower" });

Book.hasMany(Transaction, { foreignKey: "bookId" });
Transaction.belongsTo(Book, { foreignKey: "bookId" });

User.hasMany(Transaction, { foreignKey: "borrowerId", as: "borrowedTransactions" });
Transaction.belongsTo(User, { foreignKey: "borrowerId", as: "borrower" });

User.hasMany(Transaction, { foreignKey: "processedById", as: "processedTransactions" });
Transaction.belongsTo(User, { foreignKey: "processedById", as: "processedBy" });

const ensureLendingSchema = async () => {
	const [tables] = await db.query(
		`SELECT TABLE_NAME AS name FROM information_schema.TABLES
		 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Books'`
	);
	if (!tables.length) return;

	const [cols] = await db.query(
		`SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS
		 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Books'`
	);
	const names = new Set(cols.map((col) => col.name));
	if (!names.has("isAvailable")) {
		await db.query("ALTER TABLE `Books` ADD COLUMN `isAvailable` TINYINT(1) NOT NULL DEFAULT 1");
	}
	if (!names.has("borrowerId")) {
		await db.query("ALTER TABLE `Books` ADD COLUMN `borrowerId` CHAR(36) NULL");
	}

	const [transactionTables] = await db.query(
		`SELECT TABLE_NAME AS name FROM information_schema.TABLES
		 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Transactions'`
	);
	if (!transactionTables.length) return;

	const [transactionColumns] = await db.query(
		`SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS
		 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Transactions'`
	);
	const transactionNames = new Set(transactionColumns.map((col) => col.name));
	if (!transactionNames.has("note")) {
		await db.query("ALTER TABLE `Transactions` ADD COLUMN `note` VARCHAR(500) NULL");
	}
};

module.exports = { db, Book, User, Role, Transaction, ensureLendingSchema };
