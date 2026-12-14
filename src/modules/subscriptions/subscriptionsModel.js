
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

      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'ACTIVE',
          'PAST_DUE',
          'CANCELLED',
          'EXPIRED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      // Price snapshot from the selected plan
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
        type: DataTypes.ENUM('DAY', 'WEEK', 'MONTH', 'YEAR'),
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

      cancelled_at: {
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
      ],
    }
  );

  return Subscription;
};

module.exports = initSubscriptionModel;
