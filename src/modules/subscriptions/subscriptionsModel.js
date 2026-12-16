
const { DataTypes } = require('sequelize');

const initSubscriptionModel = (sequelize) => {
    const Subscription = sequelize.define(
        'Subscription',
        {
            id: {
                type: DataTypes.BIGINT,
                primaryKey: true,
                autoIncrement: true,
            },

            // User relationship
            user_id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            },

            // Plan relationship
            plan_id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                references: {
                    model: 'plans',
                    key: 'id',
                },
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            },

            // Application subscription status
            status: {
                type: DataTypes.ENUM(
                    'PENDING',
                    'ACTIVE',
                    'PAST_DUE',
                    'HALTED',
                    'PAUSED',
                    'CANCELLED',
                    'COMPLETED',
                    'EXPIRED'
                ),
                allowNull: false,
                defaultValue: 'PENDING',
            },

            // Price snapshot from selected plan (paise)
            amount: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                validate: {
                    min: 1,
                },
            },

            currency: {
                type: DataTypes.STRING(3),
                allowNull: false,
                defaultValue: 'INR',
            },

            // Billing frequency snapshot
            billing_interval: {
                type: DataTypes.ENUM(
                    'DAY',
                    'WEEK',
                    'MONTH',
                    'YEAR'
                ),
                allowNull: false,
            },

            interval_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 1,
                validate: {
                    min: 1,
                },
            },

            // Razorpay subscription information
            razorpay_subscription_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                unique: true,
            },

            razorpay_status: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },

            razorpay_short_url: {
                type: DataTypes.STRING(500),
                allowNull: true,
            },

            razorpay_sync_status: {
                type: DataTypes.ENUM(
                    'PENDING',
                    'SUCCESS',
                    'FAILED'
                ),
                allowNull: false,
                defaultValue: 'PENDING',
            },

            razorpay_sync_error: {
                type: DataTypes.TEXT,
                allowNull: true,
            },

            // Billing cycle tracking
            total_billing_cycles: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
            },

            paid_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 0,
            },

            quantity: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 1,
                validate: {
                    min: 1,
                },
            },

            // Subscription dates
            start_date: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            current_period_start: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            current_period_end: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            next_billing_date: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            // Cancellation information
            cancel_at_cycle_end: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },

            cancelled_at: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            ended_at: {
                type: DataTypes.DATE,
                allowNull: true,
            },

            // Application access management
            access_until: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            tableName: 'subscriptions',

            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',

            indexes: [
                {
                    fields: ['user_id', 'status'],
                },
                {
                    fields: ['plan_id'],
                },
                {
                    fields: ['status', 'next_billing_date'],
                },
                {
                    fields: ['razorpay_subscription_id'],
                    unique: true,
                },
                {
                    fields: ['razorpay_sync_status'],
                },
            ],
        }
    );

    // Subscription.sync({ alter: true, })
  //     .then(() => console.log('Subscription tables synced.'))
  //     .catch((error) => console.error('Error syncing database:', error));

    return Subscription;
};

module.exports = initSubscriptionModel;
