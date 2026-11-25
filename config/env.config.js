const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const required = (name) => {
	const value = process.env[name];
	if (!value) throw new Error(`Missing ${name}. Add it to the .env file.`);
	return value;
};

module.exports = {
	PORT: process.env.PORT || 3000,
	SESSION_SECRET: required("SESSION_SECRET"),
	DB_HOST: required("DB_HOST"),
	DB_PORT: process.env.DB_PORT || 3306,
	DB_USER: required("DB_USER"),
	DB_PASS: required("DB_PASS"),
	DB_NAME: required("DB_NAME"),
};
