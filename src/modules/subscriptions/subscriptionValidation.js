
const Joi = require("joi");

const createSubscriptionSchema = Joi.object({
    user_id: Joi.number()
        .integer()
        .positive()
        .required(),

    plan_id: Joi.number()
        .integer()
        .positive()
        .required(),
});

module.exports = {
    createSubscriptionSchema,
};
