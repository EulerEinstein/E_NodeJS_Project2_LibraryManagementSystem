const errorHandler = (err, req, res, next) => {
	if (res.headersSent) return next(err);

	let status = Number(err.status || err.statusCode);
	if (!status || status < 400) {
		if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
			status = 400;
		} else if (res.statusCode >= 400) {
			status = res.statusCode;
		} else {
			status = 500;
		}
	}

	res.status(status).json({
		error: {
			code: status,
			message: err.message,
		},
	});
};

module.exports = { errorHandler };
