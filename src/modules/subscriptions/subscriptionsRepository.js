
const { Subscriptions, Users, Plans } = require("../../config/sequelize");

const create = async (data, options = {}) => {
    return await Subscriptions.create(data, options);
};

const update = async (subscriptionId, data, options = {}) => {
    const [updatedRows] = await Subscriptions.update(data, {
        where: { id: subscriptionId },
        ...options,
    });

    return updatedRows;
};

const findById = async (subscriptionId, options = {}) => {
    return await Subscriptions.findByPk(subscriptionId, options);
};

const findUserById = async (userId, options = {}) => {
    console.log(userId);

    const user = await Users.findByPk(userId, options);
    return user;
};

const findPlanById = async (planId, options = {}) => {
    return await Plans.findByPk(planId, options);
};

const findExistingForUser = async (userId, statuses, options = {}) => {
    return await Subscriptions.findOne({
        where: {
            user_id: userId,
            status: statuses,
        },
        ...options,
    });
};

module.exports = {
    create,
    update,
    findById,
    findUserById,
    findPlanById,
    findExistingForUser,
};
