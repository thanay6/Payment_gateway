
const express = require("express");

const router = express.Router();

const plansController = require("./plansController");

const { createPlanSchema, updatePlanSchema, } = require("./plansValidation");
const razorpayController = require("../paymentProviders/razorpay/razorpayController")

const validateRequest = require("../../middlewares/validateRequest");

router.post("/", validateRequest(createPlanSchema), plansController.createPlan);

router.get("/", plansController.getAllPlans);
router.get("/razorpay", razorpayController.getAllPlansFromRazorpay);

router.get("/:id", plansController.getPlanById);

router.patch("/:id", validateRequest(updatePlanSchema), plansController.updatePlan);

router.delete("/:id", plansController.deletePlan);

module.exports = router;
