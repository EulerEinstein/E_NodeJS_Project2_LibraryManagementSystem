const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");

const swaggerSpec = swaggerJsdoc({
	definition: {
		openapi: "3.0.3",
		info: {
			title: "Library Management System API",
			version: "1.0.0",
			description: "Books, users, roles, and lending history. Authenticated routes use the session cookie from POST /api/users/login.",
		},
		servers: [{ url: "/" }],
		tags: [
			{ name: "Users" },
			{ name: "Books" },
			{ name: "Transactions" },
			{ name: "Roles" },
			{ name: "Admin" },
		],
		components: {
			securitySchemes: {
				session: { type: "apiKey", in: "cookie", name: "connect.sid" },
			},
			schemas: {
				error: {
					type: "object",
					properties: {
						error: {
							type: "object",
							properties: {
								code: { type: "integer" },
								message: { type: "string" },
							},
						},
					},
				},
			},
		},
	},
	apis: [path.join(__dirname, "openapi.js")],
});

module.exports = { swaggerSpec };
