const { Router } = require("express");
const {
	signUpHandler,
	getCurrentUserHandler,
	logoutUserHandler,
	updateUserHandler,
} = require("../controllers/user.controller");
const passport = require("passport");
const { isAuthenticated } = require("../middleware/access-control.middleware");
const { validateBody } = require("../middleware/validate.middleware");

const router = Router();

const credentials = {
	username: { type: "string", required: true, max: 255 },
	email: { type: "string", required: true, format: "email", max: 255 },
	password: { type: "string", required: true, min: 1, max: 72 },
};

/**
 * @openapi
 * /api/users:
 *   post:
 *     tags:
 *       - Users
 *     summary: Sign up a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateUserDto"
 *     responses:
 *       201:
 *         description: Created new user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   get:
 *     tags:
 *       - Users
 *     summary: Get the current logged in user
 *     responses:
 *       200:
 *         description: Success, return the current user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   patch:
 *     tags:
 *       - Users
 *     summary: Update the current logged in user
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
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/users/login:
 *   post:
 *     tags:
 *       - Users
 *     summary: Log in with email and password (sets the session cookie)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/LoginDto"
 *     responses:
 *       200:
 *         description: Logged in, return the user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/users/logout:
 *   post:
 *     tags:
 *       - Users
 *     summary: Log out the current user
 *     responses:
 *       200:
 *         description: Logged out
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 */

router.route("/")
	.post(validateBody(credentials), signUpHandler)
	.get(isAuthenticated, getCurrentUserHandler)
	.patch(
		isAuthenticated,
		validateBody({
			username: { type: "string", max: 255 },
			email: { type: "string", format: "email", max: 255 },
			password: { type: "string", min: 1, max: 72 },
		}, { requireOne: true }),
		updateUserHandler
	);

router.route("/login").post(
	validateBody({
		email: { type: "string", required: true, format: "email", max: 255 },
		password: { type: "string", required: true, min: 1, max: 72 },
	}),
	passport.authenticate("local"),
	getCurrentUserHandler
);

router.route("/logout").post(isAuthenticated, logoutUserHandler);

module.exports = router;
