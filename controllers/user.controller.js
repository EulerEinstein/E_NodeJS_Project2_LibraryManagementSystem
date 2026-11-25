const asyncHandler = require("express-async-handler");
const { createNewUser, findUserByIdAndUpdate } = require("../services/user.service.js");
const { createHttpError } = require("../utils/http-error");

const signUpHandler = asyncHandler(async (req, res) => {
        const { username, password, email } = req.body;
        const user = await createNewUser({ username, password, email });
        res.status(201).json(user);
});

const getCurrentUserHandler = asyncHandler(async (req, res) => {
	res.json(req.user);
});

const logoutUserHandler = asyncHandler(async (req, res) => {
        await new Promise((resolve, reject) => {
                req.logout((err) => (err ? reject(createHttpError("Unable to logout", 500)) : resolve()));
        });
        res.sendStatus(200);
});

const updateUserHandler = asyncHandler(async (req, res) => {
	const { password, username, email } = req.body;
	const user = await findUserByIdAndUpdate( req.user.id, {
		password,
		username,
		email,
	});
	res.json(user);
});


module.exports = { signUpHandler, getCurrentUserHandler, logoutUserHandler, updateUserHandler };