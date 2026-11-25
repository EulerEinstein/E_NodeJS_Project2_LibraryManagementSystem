const { DataTypes } = require("sequelize");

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
