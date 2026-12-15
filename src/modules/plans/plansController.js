
const plansService = require("./plansService");

const createPlan = async (req, res, next) => {
    try {
        const plan = await plansService.createPlan(req.body);

        return res.status(201).json({
            success: true,
            message: "Plan created successfully",
            data: plan,
        });
    } catch (error) {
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
