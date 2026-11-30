const { Router } = require("express");
const swaggerUI = require("swagger-ui-express");
const { swaggerSpecification } = require("../config/swagger.config");
const bookRouter = require("./book.router");
const userRouter = require("./user.router");
const roleRouter = require("./role.router");
const adminRouter = require("./admin.router");
const transactionRouter = require("./transaction.router");

const router = Router();

router.use("/books", bookRouter);
router.use("/docs", swaggerUI.serve);
router.use("/docs", swaggerUI.setup(swaggerSpecification));
router.use("/users", userRouter);
router.use("/roles", roleRouter);
router.use("/admin", adminRouter);
router.use("/transactions", transactionRouter);

module.exports = { router };
