const express = require('express');
const router = express.Router();
const userRoutes = require('./modules/users/userRoute')
const planRoutes = require('./modules/plans/plansRoutes')
const subscriptionRoutes = require('./modules/subscriptions/subscriptionsRoutes')

router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Express Server Running Successfully',
    });
});

router.use("/users", userRoutes);
router.use("/plans", planRoutes);
router.use("/subscription", subscriptionRoutes);

module.exports = router;