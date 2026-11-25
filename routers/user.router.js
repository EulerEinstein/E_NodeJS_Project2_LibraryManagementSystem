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
