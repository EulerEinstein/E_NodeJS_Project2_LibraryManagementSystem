const expressAsyncHandler = require("express-async-handler");
const { createHttpError } = require("../utils/http-error");

const isAuthenticated = expressAsyncHandler(async (req, res, next) => {
	if (req.isAuthenticated()) return next();
	throw createHttpError("User is not logged in", 401);
});

const isStaff = (req, res, next) => {
	if (req.user?.isStaff) return next();
	throw createHttpError("Forbidden resource", 403);
};

const hasPermission = (permission) => {
	return (req, res, next) => {
		if (req.user?.Role?.[permission]) return next();
		throw createHttpError("Forbidden resource", 403);
	};
};

const isLibrarian = (req, res, next) => {
	const role = req.user?.Role;
	const canWorkInLibrary = role?.canLendBooks || role?.canManageBooks || role?.canManageUsers;
	if (req.user?.isStaff && canWorkInLibrary) return next();
	throw createHttpError("Forbidden resource", 403);
};

const isAdmin = (req, res, next) => {
	const role = req.user?.Role;
	if (req.user?.isStaff && role?.canManageStaff && role?.canManageUsers) return next();
	throw createHttpError("Forbidden resource", 403);
};

module.exports = { isAuthenticated, isStaff, hasPermission, isLibrarian, isAdmin };
