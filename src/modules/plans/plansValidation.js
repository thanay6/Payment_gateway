
const Joi = require("joi");

const createPlanSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required(),

    description: Joi.string()
        .allow(null, "")
        .optional(),

    plan_for: Joi.string()
        .valid("CLIENT", "CONSULTANT")
        .required(),

    amount: Joi.number()
        .integer()
        .positive()
        .required(),

    currency: Joi.string()
        .length(3)
        .uppercase()
        .default("INR"),

    billing_interval: Joi.string()
        .valid("DAY", "WEEK", "MONTH", "YEAR")
        .required(),

    interval_count: Joi.number()
        .integer()
        .min(1)
        .default(1),

    trial_days: Joi.number()
        .integer()
        .min(0)
        .default(0),

    is_active: Joi.boolean()
        .default(true),
});

const updatePlanSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100),
    description: Joi.string().allow(null, ""),
    plan_for: Joi.string().valid("CLIENT", "CONSULTANT"),
    amount: Joi.number().integer().positive(),
    currency: Joi.string().length(3).uppercase(),
    billing_interval: Joi.string()
        .valid("DAY", "WEEK", "MONTH", "YEAR"),
    interval_count: Joi.number().integer().min(1),
    trial_days: Joi.number().integer().min(0),
    is_active: Joi.boolean(),
}).min(1);

module.exports = {
    createPlanSchema,
    updatePlanSchema,
};
