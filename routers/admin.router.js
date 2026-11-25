const { Router } = require("express");
const {
	getAllStaffHandler,
	createStaffUserHandler,
	updateStaffHandler,
	deleteStaffHandler,
	getAllUsersHandler,
	updateUserHandler,
	removeUserHandler,
} = require("../controllers/admin.controller");
const {
	isAuthenticated,
	isLibrarian,
	isAdmin,
	hasPermission,
} = require("../middleware/access-control.middleware");
const { validateBody, validateParams } = require("../middleware/validate.middleware");

const router = Router();

router.use(isAuthenticated);

router.route("/staff")
	.get(isAdmin, getAllStaffHandler)
	.post(
		isAdmin,
		validateBody({
			roleId: { type: "string", required: true, format: "uuid" },
			email: { type: "string", required: true, format: "email", max: 255 },
			username: { type: "string", required: true, max: 255 },
			password: { type: "string", required: true, min: 1, max: 72 },
		}),
		createStaffUserHandler
	);

router.route("/staff/:id")
	.patch(
		isAdmin,
		validateParams("id"),
		validateBody({
			roleId: { type: "string", format: "uuid" },
			email: { type: "string", format: "email", max: 255 },
			username: { type: "string", max: 255 },
			password: { type: "string", min: 1, max: 72 },
		}, { requireOne: true }),
		updateStaffHandler
	)
	.delete(isAdmin, validateParams("id"), deleteStaffHandler);

router.route("/users")
	.get(isLibrarian, hasPermission("canManageUsers"), getAllUsersHandler);

router.route("/users/:id")
	.patch(
		isLibrarian,
		hasPermission("canManageUsers"),
		validateParams("id"),
		validateBody({
			username: { type: "string", max: 255 },
			email: { type: "string", format: "email", max: 255 },
			password: { type: "string", min: 1, max: 72 },
		}, { requireOne: true }),
		updateUserHandler
	)
	.delete(isLibrarian, hasPermission("canManageUsers"), validateParams("id"), removeUserHandler);

module.exports = router;
