
const db = require("../../config/sequelize");
const subscriptionRepository = require("./subscriptionsRepository");
const razorpayService = require("../paymentProviders/razorpay/razorpayService");

const createSubscription = async (data) => {

    const transaction = await db.sequelize.transaction();

    let subscription;
    let plan;
    let user;

    try {


        // Step 1: Find user
        user = await subscriptionRepository.findUserById(
            data.user_id,
            { transaction }
        );

        if (!user) {
            throw new Error("User not found");
        }

        if (user.status !== "ACTIVE") {
            throw new Error("User account is not active");
        }

        // Step 2: Find plan
        plan = await subscriptionRepository.findPlanById(
            data.plan_id,
            { transaction }
        );

        if (!plan) {
            throw new Error("Plan not found");
        }

        if (!plan.is_active) {
            throw new Error("Selected plan is inactive");
        }

        // Step 3: Validate Razorpay plan synchronization
        if (
            plan.razorpay_sync_status !== "SUCCESS" ||
            !plan.razorpay_plan_id
        ) {
            throw new Error("Plan is not synchronized with Razorpay");
        }

        // Step 4: Validate plan configuration
        if (
            !Number.isInteger(Number(plan.total_billing_cycles)) ||
            Number(plan.total_billing_cycles) < 1
        ) {
            throw new Error("Invalid plan billing cycle configuration");
        }

        // Step 5: Validate plan and user roles
        if (user.role !== plan.plan_for) {
            throw new Error("Selected plan is not available for this user");
        }

        // Step 6: Check existing subscription
        const existingSubscription = await subscriptionRepository.findExistingForUser(
            user.id,
            ["PENDING", "ACTIVE", "PAST_DUE", "HALTED"],
            { transaction }
        );

        if (existingSubscription) {
            throw new Error(
                "User already has an ongoing subscription"
            );
        }

        // Step 7: Create local subscription
        subscription = await subscriptionRepository.create(
            {
                user_id: user.id,
                plan_id: plan.id,

                status: "PENDING",

                amount: plan.amount,
                currency: plan.currency,

                billing_interval: plan.billing_interval,
                interval_count: plan.interval_count,

                total_billing_cycles: plan.total_billing_cycles,
                paid_count: 0,

                razorpay_sync_status: "PENDING",
            },
            { transaction }
        );

        // Step 8: Commit local subscription
        await transaction.commit();

    } catch (error) {

        if (!transaction.finished) {
            await transaction.rollback();
        }

        throw error;
    }

    // Step 9: Create subscription in Razorpay
    try {
        
        console.log("Create subscription in Razorpay",plan);
        console.log("Create subscription in Razorpay",user);
        
        const razorpaySubscription =
            await razorpayService.createRazorpaySubscription({
                plan,
                user,
                subscription,
            });

        console.log(razorpaySubscription);


        // Step 10: Update local subscription
        await subscriptionRepository.update(
            subscription.id,
            {
                razorpay_subscription_id: razorpaySubscription.id,
                razorpay_status: razorpaySubscription.status,
                razorpay_short_url: razorpaySubscription.short_url,

                razorpay_sync_status: "SUCCESS",
                razorpay_sync_error: null,
            }
        );

    } catch (razorpayError) {

        console.log(razorpayError);
        
        // Step 11: Save Razorpay failure
        await subscriptionRepository.update(
            subscription.id,
            {
                razorpay_sync_status: "FAILED",
                razorpay_sync_error: razorpayError.message,
            }
        );

        return await subscriptionRepository.findById(subscription.id);
    }

    return await subscriptionRepository.findById(subscription.id);
};





module.exports = {
    createSubscription,
};
