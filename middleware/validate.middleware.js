const { createHttpError } = require("../utils/http-error");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeString = (value) => value
	.replace(/\0/g, "")
	.replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
	.replace(/<[^>]*>/g, "")
	.trim();

const validateBody = (fields, { requireOne = false } = {}) => (req, res, next) => {
	if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
		throw createHttpError("Request body must be a JSON object", 400);
	}

	const unexpected = Object.keys(req.body).filter((key) => !fields[key]);
	if (unexpected.length) {
		throw createHttpError(`Unexpected fields: ${unexpected.join(", ")}`, 400);
	}

	const clean = {};
	for (const [key, rule] of Object.entries(fields)) {
		let value = req.body[key];
		const missing = value === undefined || value === null || value === "";
		if (missing) {
			if (rule.required) throw createHttpError(`${key} is required`, 400);
			continue;
		}

		if (rule.type === "string") {
			if (typeof value !== "string") throw createHttpError(`${key} must be a string`, 400);
			value = sanitizeString(value);
			if (!value) {
				if (rule.required) throw createHttpError(`${key} is required`, 400);
				continue;
			}
			if (rule.min && value.length < rule.min) {
				throw createHttpError(`${key} must be at least ${rule.min} characters`, 400);
			}
			if (rule.max && value.length > rule.max) {
				throw createHttpError(`${key} must be at most ${rule.max} characters`, 400);
			}
			if (rule.enum && !rule.enum.includes(value)) {
				throw createHttpError(`${key} must be one of: ${rule.enum.join(", ")}`, 400);
			}
			if (rule.format === "email" && !EMAIL.test(value)) {
				throw createHttpError(`${key} must be a valid email`, 400);
			}
			if (rule.format === "uuid" && !UUID.test(value)) {
				throw createHttpError(`${key} must be a valid id`, 400);
			}
		} else if (rule.type === "boolean") {
			if (typeof value !== "boolean") throw createHttpError(`${key} must be a boolean`, 400);
		}

		clean[key] = value;
	}

	if (requireOne && Object.keys(clean).length === 0) {
		throw createHttpError("At least one field is required", 400);
	}

	req.body = clean;
	next();
};

const sanitizeQuery = (fields) => (req, res, next) => {
	const clean = {};
	for (const [key, value] of Object.entries(req.query)) {
		if (Array.isArray(value) || (value !== null && typeof value === "object")) {
			throw createHttpError(`Invalid query parameter: ${key}`, 400);
		}
		if (!fields[key] || typeof value !== "string") continue;

		const rule = fields[key];
		const trimmed = sanitizeString(value);
		if (!trimmed) continue;

		if (rule.format === "uuid") {
			if (!UUID.test(trimmed)) throw createHttpError(`${key} must be a valid id`, 400);
			clean[key] = trimmed;
		} else if (rule.type === "boolean") {
			if (trimmed !== "true" && trimmed !== "false") {
				throw createHttpError(`${key} must be true or false`, 400);
			}
			clean[key] = trimmed === "true";
		} else if (rule.enum) {
			if (!rule.enum.includes(trimmed)) {
				throw createHttpError(`${key} must be one of: ${rule.enum.join(", ")}`, 400);
			}
			clean[key] = trimmed;
		} else {
			clean[key] = trimmed;
		}
	}
	req.query = clean;
	next();
};

const validateParams = (...names) => (req, res, next) => {
	for (const name of names) {
		if (!UUID.test(req.params[name] || "")) {
			throw createHttpError(`Invalid ${name}`, 400);
		}
	}
	next();
};

module.exports = { validateBody, sanitizeQuery, validateParams };
