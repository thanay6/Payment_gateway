
const { Plans } = require("../../config/sequelize");

const create = async (data, options = {}) => {
    return await Plans.create(data, options);
};

const updatePlan = async (planId, data, options = {}) => {
    const [updatedRows] = await Plans.update(data, {
        where: {
            id: planId,
        },
        ...options,
    });

    return updatedRows;
};
const findById = async (id) => {
    return await Plans.findByPk(id);
};

const findAll = async (filters = {}) => {
    const where = {};

    console.log(filters);


    if (filters.plan_for) {
        where.plan_for = filters.plan_for;
    }

    if (filters.is_active !== undefined) {
        where.is_active = filters.is_active;
    }

    console.log(where);

    return await Plans.findAndCountAll({
        where,
        limit: filters.limit,
        offset: filters.offset,
        order: [["created_at", "DESC"]],
    });
};

const update = async (plan, data, options) => {
    return await plan.update(data);
};

const deletePlan = async (plan) => {
    return await plan.destroy();
};

module.exports = {
    create,
    findById,
    findAll,
    update,
    deletePlan,
    updatePlan,
};
