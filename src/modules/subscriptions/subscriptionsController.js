
const subscriptionService = require("./subscriptionsService");

const createSubscription = async (req, res, next) => {
    try {

        console.log(req.body);

        const subscription = await subscriptionService.createSubscription(req.body);

        console.log(subscription);
        

        // Razorpay synchronization failed
        if (subscription.razorpay_sync_status === "FAILED") {
            return res.status(502).json({
                success: false,
                message: "Subscription created locally, but Razorpay synchronization failed",
                data: subscription,
            });
        }

        return res.status(201).json({
            success: true,
            message: "Subscription created successfully",
            data: subscription,
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSubscription,
};
