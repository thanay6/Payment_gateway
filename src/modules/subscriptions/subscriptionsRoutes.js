
const express = require("express");
const router = express.Router();

const subscriptionController = require("./subscriptionsController");
const  validateRequest  = require("../../middlewares/validateRequest");
const { createSubscriptionSchema, } = require("./subscriptionValidation");

// POST /api/v1/subscriptions
router.post("/", validateRequest(createSubscriptionSchema), subscriptionController.createSubscription);

module.exports = router;
