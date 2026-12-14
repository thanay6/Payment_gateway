const express = require('express');
const router = express.Router();
const userRoutes = require('./modules/users/userRoute')

router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Express Server Running Successfully',
    });
});

router.use("/users", userRoutes);

module.exports = router;