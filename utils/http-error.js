const createHttpError = (message, status) => {
	const err = new Error(message);
	err.status = status;
	return err;
};

module.exports = { createHttpError };
