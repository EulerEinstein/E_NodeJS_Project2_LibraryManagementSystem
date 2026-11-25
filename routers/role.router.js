const { Router } = require("express");
const {
	findAllRolesHandler,
	newRoleHandler,
	updateRoleHandler,
	deleteRoleHandler,
} = require("../controllers/role.controller");
const {
	isAuthenticated,
	isAdmin,
} = require("../middleware/access-control.middleware");
const { validateBody, validateParams } = require("../middleware/validate.middleware");

const router = Router();

const permissionFields = {
	canLendBooks: { type: "boolean" },
	canManageBooks: { type: "boolean" },
	canManageStaff: { type: "boolean" },
	canManageUsers: { type: "boolean" },
};

router.use(isAuthenticated);
router.use(isAdmin);

router.route("/")
	.get(findAllRolesHandler)
	.post(validateBody({
		name: { type: "string", required: true, max: 255 },
		...permissionFields,
	}), newRoleHandler);

router.route("/:id")
	.patch(
		validateParams("id"),
		validateBody({
			name: { type: "string", max: 255 },
			...permissionFields,
		}, { requireOne: true }),
		updateRoleHandler
	)
	.delete(validateParams("id"), deleteRoleHandler);

module.exports = router;
