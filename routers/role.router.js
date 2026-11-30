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

/**
 * @openapi
 * /api/roles:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get all the roles
 *     responses:
 *       200:
 *         description: Success, return all the roles in array
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/RoleDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   post:
 *     tags:
 *       - Roles
 *     summary: Create a new role
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateRoleDto"
 *     responses:
 *       201:
 *         description: Created new role
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/RoleDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/roles/{id}:
 *   patch:
 *     tags:
 *       - Roles
 *     summary: Update a role by id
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
 *             $ref: "#/components/schemas/UpdateRoleDto"
 *     responses:
 *       200:
 *         description: Successfully updated the role
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/RoleDto"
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
 *       - Roles
 *     summary: Delete a role by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Successfully deleted the role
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
