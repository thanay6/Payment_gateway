
const plansService = require("./plansService");
const db = require("../../config/sequelize")

const createPlan = async (req, res, next) => {
    const transaction = await db.sequelize.transaction();

    try {
        // Step 1: Create local plan
        const plan = await plansService.createPlan(
            req.body,
            transaction
        );

        // Step 2: Commit local plan
        await transaction.commit();

        // Step 3: Create corresponding Razorpay plan
        const updatedPlan = await plansService.syncRazorpayPlan(
            plan.id
        );

        return res.status(201).json({
            success: true,
            message:
                updatedPlan.razorpay_sync_status === "SUCCESS"
                    ? "Plan created and synchronized successfully"
                    : "Plan created, but Razorpay synchronization failed",
            data: updatedPlan,
        });

    } catch (error) {
        console.log(error);

        if (!transaction.finished) {
            await transaction.rollback();
        }

        next(error);
    }
};

const getPlanById = async (req, res, next) => {
    try {
        const plan = await plansService.getPlanById(req.params.id);

        return res.status(200).json({
            success: true,
            data: plan,
        });
    } catch (error) {
        next(error);
    }
};

const getAllPlans = async (req, res, next) => {
    try {
        console.log(req.query);
        const result = await plansService.getAllPlans(req.query);

        return res.status(200).json({
            success: true,
            data: result.plans,
            pagination: result.pagination,
        });
    } catch (error) {
        next(error);
    }
};

const updatePlan = async (req, res, next) => {
    try {
        const plan = await plansService.updatePlan(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Plan updated successfully",
            data: plan,
        });
    } catch (error) {
        next(error);
    }
};

const deletePlan = async (req, res, next) => {
    try {
        const result = await plansService.deletePlan(req.params.id);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPlan,
    getPlanById,
    getAllPlans,
    updatePlan,
    deletePlan,
};
