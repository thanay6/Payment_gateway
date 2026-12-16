
const plansRepository = require("./plansRepository");
const razorpayService = require("../paymentProviders/razorpay/razorpayService")

// const createPlan = async (data) => {


//     const plan = await plansRepository.create(data);

//     console.log(plan);



//     const razorpayPlan = await razorpayService.createRazorpayPlan(planData);

//     console.log(razorpayPlan.id);

//     return plan;
// };

// Step 1: Create local plan


const createPlan = async (data, transaction) => {
    const plan = await plansRepository.create(
        {
            ...data,
            razorpay_sync_status: "PENDING",
            razorpay_plan_id: null,
            razorpay_sync_error: null,
        },
        { transaction }
    );

    return plan;
};

// Step 2: Synchronize plan with Razorpay
const syncRazorpayPlan = async (planId) => {
    const plan = await plansRepository.findById(planId);

    if (!plan) {
        throw new Error("Plan not found");
    }

    try {
        const razorpayPlan = await razorpayService.createRazorpayPlan(plan);

        // Update local plan after Razorpay success
        await plansRepository.updatePlan(
            planId,
            {
                razorpay_plan_id: razorpayPlan.id,
                razorpay_sync_status: "SUCCESS",
                razorpay_sync_error: null,
            }
        );

        return await plansRepository.findById(planId);

    } catch (razorpayError) {

        // Record Razorpay failure in database
        await plansRepository.updatePlan(
            planId,
            {
                razorpay_sync_status: "FAILED",
                razorpay_sync_error: razorpayError.message,
            }
        );

        return await plansRepository.findById(planId);
    }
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
    syncRazorpayPlan,
};
