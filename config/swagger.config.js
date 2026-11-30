const path = require("path");
const { name, version } = require("../package.json");
const swaggerJsdoc = require("swagger-jsdoc");

// This swaggerConfig object will tell swagger-jsdoc:
// "Here are the settings you should use when generating my API documentation."
const swaggerConfig = {
	definition: {
		openapi: "3.0.0",
		info: {
			title: name,
			version,
		},
	},
	// Which route should it look for.
	// The files in the folders to be scanned by the swaggerConfig
	// (resolved from this file so the docs build no matter where the server is started from;
	// glob patterns need forward slashes, so Windows backslashes are swapped)
	apis: [
		path.join(__dirname, "../routers/*.js").replace(/\\/g, "/"),
		path.join(__dirname, "../models/*.js").replace(/\\/g, "/"),
	],
};

// Generate the swagger specification
const swaggerSpecification = swaggerJsdoc(swaggerConfig);

module.exports = { swaggerSpecification };
