const { createHttpError } = require("./http-error");

const pick = (source, keys) => {
	const out = {};
	if (!source) return out;
	for (const key of keys) {
		if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
			out[key] = source[key];
		}
	}
	return out;
};

const pickFilters = (source, keys) => {
	const out = pick(source, keys);
	for (const [key, value] of Object.entries(out)) {
		if (Array.isArray(value) || (value !== null && typeof value === "object")) {
			throw createHttpError(`Invalid filter: ${key}`, 400);
		}
	}
	return out;
};

module.exports = { pick, pickFilters };
