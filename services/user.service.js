const { User, Role } = require("../models");
const { pick, pickFilters } = require("../utils/shape");
const { createHttpError } = require("../utils/http-error");

const USER_WRITE = ["username", "email", "password", "isStaff", "roleId"];
const USER_FILTERS = ["id", "username", "email", "isStaff", "roleId"];

const createNewUser = (body) => {
	return User.create(pick(body, USER_WRITE));
};

const findManyUsers = (searchParam) => {
	return User.findAll({
		where: pickFilters(searchParam, USER_FILTERS),
		include: Role,
	});
};

const findUserById = async (id) => {
	const user = await User.findByPk(id, { include: Role });
	if (!user) throw createHttpError("User with specified id does not exist", 404);
	return user;
};

const findOneUser = (searchParam) => {
	return User.findOne({
		where: pickFilters(searchParam, USER_FILTERS),
		include: Role,
	});
};

const findUserByIdAndUpdate = async (id, body) => {
	const user = await findUserById(id);
	const updates = pick(body, USER_WRITE);
	for (const key of Object.keys(updates)) {
		if (key === "password" && !updates.password) continue;
		user[key] = updates[key];
	}
	await user.save();
	return findUserById(id);
};

const findUserByIdAndDelete = async (id) => {
	const user = await findUserById(id);
	await user.destroy();
	return user;
};

module.exports = {
	createNewUser,
	findUserById,
	findOneUser,
	findManyUsers,
	findUserByIdAndUpdate,
	findUserByIdAndDelete,
};
