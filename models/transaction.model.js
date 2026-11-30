const { DataTypes } = require("sequelize");

/**
 * @openapi
 * components:
 *   schemas:
 *     LendBookDto:
 *       type: object
 *       properties:
 *         action:
 *           type: string
 *           enum: [lend, return]
 *           default: lend
 *         userId:
 *           type: string
 *         note:
 *           type: string
 *       required:
 *         - action
 *         - userId
 *     CreateTransactionDto:
 *       type: object
 *       properties:
 *         bookId:
 *           type: string
 *         action:
 *           type: string
 *           enum: [lend, return]
 *           default: lend
 *         userId:
 *           type: string
 *         note:
 *           type: string
 *       required:
 *         - bookId
 *         - action
 *         - userId
 *     UpdateTransactionDto:
 *       type: object
 *       properties:
 *         note:
 *           type: string
 *           default: Returned in good condition
 *       required:
 *         - note
 *     TransactionDto:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         action:
 *           type: string
 *           enum: [lend, return]
 *         bookId:
 *           type: string
 *         borrowerId:
 *           type: string
 *         processedById:
 *           type: string
 *         note:
 *           type: string
 *           nullable: true
 *         Book:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             title:
 *               type: string
 *             author:
 *               type: string
 *         borrower:
 *           $ref: "#/components/schemas/UserSummaryDto"
 *         processedBy:
 *           $ref: "#/components/schemas/UserSummaryDto"
 *         createdAt:
 *           type: string
 *           format: date
 *         updatedAt:
 *           type: string
 *           format: date
 *     LendResultDto:
 *       type: object
 *       properties:
 *         book:
 *           $ref: "#/components/schemas/BookDto"
 *         transaction:
 *           $ref: "#/components/schemas/TransactionDto"
 */

const transactionModel = (db) => {
	return db.define("Transaction", {
		id: {
			type: DataTypes.UUID,
			allowNull: false,
			primaryKey: true,
			defaultValue: DataTypes.UUIDV4,
		},
		action: {
			type: DataTypes.ENUM("lend", "return"),
			allowNull: false,
		},
		bookId: {
			type: DataTypes.UUID,
			allowNull: false,
		},
		borrowerId: {
			type: DataTypes.UUID,
			allowNull: false,
		},
		processedById: {
			type: DataTypes.UUID,
			allowNull: false,
		},
		note: {
			type: DataTypes.STRING(500),
			allowNull: true,
		},
	});
};

module.exports = { transactionModel };
