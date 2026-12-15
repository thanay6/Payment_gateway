
const plansRepository = require("./plansRepository");

const createPlan = async (data) => {
    return await plansRepository.create(data);
};

const getPlanById = async (id) => {
    const plan = await plansRepository.findById(id);

    if (!plan) {
        throw new Error("Plan not found");
    }

    return plan;
};

const getAllPlans = async (filters) => {
    const page = Math.max(Number(filters.page) || 1, 1);
    const limit = Math.min(
        Math.max(Number(filters.limit) || 10, 1),
        100
    );

    console.log(typeof(filters.is_active));


    // const active = filters.is_active 
    const offset = (page - 1) * limit;

    const result = await plansRepository.findAll({
        plan_for: filters.plan_for,
        is_active: (filters.is_active === 'true' || filters.is_active === '1'),
        limit,
        offset,
    });

    return {
        plans: result.rows,
        pagination: {
            total: result.count,
            page,
            limit,
            totalPages: Math.ceil(result.count / limit),
        },
    };
};

const updatePlan = async (id, data) => {
    const plan = await plansRepository.findById(id);

    if (!plan) {
        throw new Error("Plan not found");
    }

    return await plansRepository.update(plan, data);
};

const deletePlan = async (id) => {
    const plan = await plansRepository.findById(id);

    if (!plan) {
        throw new Error("Plan not found");
    }

    await plansRepository.deletePlan(plan);

    return {
        message: "Plan deleted successfully",
    };
};

module.exports = {
    createPlan,
    getPlanById,
    getAllPlans,
    updatePlan,
    deletePlan,
};
