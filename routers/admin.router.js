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

/**
 * @openapi
 * /api/admin/staff:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get all the staff (librarians)
 *     responses:
 *       200:
 *         description: Success, return all the staff in array
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/UserDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   post:
 *     tags:
 *       - Admin
 *     summary: Create a new staff member
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateStaffDto"
 *     responses:
 *       201:
 *         description: Created new staff member
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/admin/staff/{id}:
 *   patch:
 *     tags:
 *       - Admin
 *     summary: Update a staff member by id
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
 *             $ref: "#/components/schemas/UpdateStaffDto"
 *     responses:
 *       200:
 *         description: Successfully updated the staff member
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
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
 *       - Admin
 *     summary: Remove staff access from a user by id (isStaff false, roleId null)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User is no longer staff
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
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
 * /api/admin/users:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get all the users
 *     responses:
 *       200:
 *         description: Success, return all the users in array
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/UserDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/admin/users/{id}:
 *   patch:
 *     tags:
 *       - Admin
 *     summary: Update a member's account by id (librarians cannot edit staff accounts)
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
 *             $ref: "#/components/schemas/UpdateUserDto"
 *     responses:
 *       200:
 *         description: Successfully updated the user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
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
 *       - Admin
 *     summary: Delete a user by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Successfully deleted the user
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
