
const { DataTypes } = require('sequelize');

const initPaymentTransactionModel = (sequelize) => {
  const PaymentTransaction = sequelize.define(
    'PaymentTransaction',
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
      },

      order_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: 'payment_orders',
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

      provider_payment_id: {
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

      payment_method: {
        type: DataTypes.ENUM(
          'CARD',
          'UPI',
          'NETBANKING',
          'WALLET',
          'EMI',
          'PAYLATER',
          'OTHER'
        ),
        allowNull: false,
        defaultValue: 'OTHER',
      },

      status: {
        type: DataTypes.ENUM(
          'CREATED',
          'AUTHORIZED',
          'CAPTURED',
          'FAILED',
          'REFUNDED'
        ),
        allowNull: false,
        defaultValue: 'CREATED',
      },

      failure_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      paid_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      gateway_response: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      tableName: 'payment_transactions',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',

      indexes: [
        {
          unique: true,
          fields: ['provider_id', 'provider_payment_id'],
        },
        {
          fields: ['order_id'],
        },
        {
          fields: ['user_id', 'status'],
        },
        {
          fields: ['subscription_id'],
        },
      ],
    }
  );

  return PaymentTransaction;
};

module.exports = initPaymentTransactionModel;
