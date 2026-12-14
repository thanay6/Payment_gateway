
const { DataTypes } = require('sequelize');

const initPaymentProviderModel = (sequelize) => {
  const PaymentProvider = sequelize.define(
    'PaymentProvider',
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
      },

      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      display_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      environment: {
        type: DataTypes.ENUM('TEST', 'LIVE'),
        allowNull: false,
        defaultValue: 'TEST',
      },
    },
    {
      tableName: 'payment_providers',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return PaymentProvider;
};

module.exports = initPaymentProviderModel;
