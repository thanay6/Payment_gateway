
const { DataTypes } = require('sequelize');

const initPaymentOrderModel = (sequelize) => {
  const PaymentOrder = sequelize.define(
    'PaymentOrder',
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

      subscription_id: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
          model: 'subscriptions',
          key: 'id',
        },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },

      provider_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: 'payment_providers',
          key: 'id',
        },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },

      provider_order_id: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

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

      status: {
        type: DataTypes.ENUM(
          'CREATED',
          'ATTEMPTED',
          'PAID',
          'FAILED',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'CREATED',
      },

      receipt: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      idempotency_key: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },

      notes: {
        type: DataTypes.JSON,
        allowNull: true,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'payment_orders',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',

      indexes: [
        {
          fields: ['user_id', 'status'],
        },
        {
          fields: ['subscription_id'],
        },
        {
          unique: true,
          fields: ['provider_id', 'provider_order_id'],
        },
      ],
    }
  );

  return PaymentOrder;
};

module.exports = initPaymentOrderModel;
