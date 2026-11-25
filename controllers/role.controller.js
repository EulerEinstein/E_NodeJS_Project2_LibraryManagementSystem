const asyncHandler = require("express-async-handler");
const { 
    createNewRole, 
    findRoleByIdAndUpdate,
    findRoleByIdAndDelete,
    findManyRoles
 } = require("../services/role.service");

const newRoleHandler = asyncHandler(async (req, res) => {
	const { name, ...perms } = req.body;
	const role = await createNewRole({ name, ...perms });
	res.status(201).json(role);
});

const updateRoleHandler = asyncHandler(async (req, res) => {
	const { name, ...perms } = await req.body;
	const role = await findRoleByIdAndUpdate(req.params.id, { name, ...perms });
	res.status(200).json(role);
});

const deleteRoleHandler = asyncHandler(async (req, res) => {
	await findRoleByIdAndDelete(req.params.id);
	res.status(204).end();
});

const findAllRolesHandler = asyncHandler(async (req, res) => {
	const roles = await findManyRoles({ });
	res.json(roles);
});

module.exports = { 
    newRoleHandler, 
    updateRoleHandler, 
    deleteRoleHandler, 
    findAllRolesHandler 
};
