const express = require("express");
const { router } = require("./routers");
const { db, ensureLendingSchema } = require("./models");
const { errorHandler } = require("./middleware/error.middleware");
const { PORT, SESSION_SECRET } = require("./config/env.config");
const session = require("express-session");
const passport = require("passport");
const { initPassport } = require("./utils/passport.utils");
const swaggerUi = require("swagger-ui-express");
const { swaggerSpec } = require("./config/swagger.config");

initPassport(passport);
const app = express();

app.use(express.json());

app.use(
	session({
		secret: SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
	})
);
app.use(passport.initialize());
app.use(passport.session());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", router);
app.use(errorHandler);

const server = app.listen(PORT, async () => {
	console.log("Server is running on port", PORT);
	console.log("API docs at http://localhost:" + PORT + "/api-docs");
	try {
		await db.sync();
		await ensureLendingSchema();
		await db.authenticate();
	} catch (err) {
		console.error("Database setup failed:", err.message);
	}
});

server.on("error", (err) => {
	console.error("Server failed to start:", err.message);
	process.exit(1);
});

process.on("unhandledRejection", (reason) => {
	console.error("Unhandled rejection:", reason);
});

process.on("uncaughtException", (err) => {
	console.error("Uncaught exception:", err);
});
