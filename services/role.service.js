const { Role } = require("../models");
const { pick, pickFilters } = require("../utils/shape");
const { createHttpError } = require("../utils/http-error");

const ROLE_FIELDS = ["name", "canLendBooks", "canManageBooks", "canManageStaff", "canManageUsers"];

const createNewRole = (body) => {
	return Role.create(pick(body, ROLE_FIELDS));
};

const findManyRoles = (searchParam) => {
	return Role.findAll({ where: pickFilters(searchParam, ROLE_FIELDS) });
};

const findRoleById = async (id) => {
	const role = await Role.findByPk(id);
	if (!role) throw createHttpError("Role with specified id does not exist", 404);
	return role;
};

const findOneRole = (searchParam) => {
	return Role.findOne({ where: pickFilters(searchParam, ROLE_FIELDS) });
};

const findRoleByIdAndUpdate = async (id, body) => {
	const role = await findRoleById(id);
	const updates = pick(body, ROLE_FIELDS);
	for (const key of Object.keys(updates)) {
		role[key] = updates[key];
	}
	await role.save();
	return role;
};

const findRoleByIdAndDelete = async (id) => {
	const role = await findRoleById(id);
	await role.destroy();
	return role;
};

module.exports = {
	createNewRole,
	findRoleById,
	findOneRole,
	findManyRoles,
	findRoleByIdAndUpdate,
	findRoleByIdAndDelete,
};
