const { Sequelize } = require('sequelize');
const config = require('./database');
const initUserModel = require('../modules/users/userModel')
const initPlanModel = require('../modules/plans/plansModel')
const initSubscriptionModel = require('../modules/subscriptions/subscriptionsModel')
const initPaymentOrderModel = require('../modules/paymentOrder/paymentOrderModel')
const initPaymentProviderModel = require('../modules/paymentProviders/paymentProvidersModel')
const initPaymentTransactionModel = require('../modules/paymentTransactions/paymentTransactionsModel')

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port || 3306,
    dialect: 'mysql',

    logging: false,

    dialectOptions: {
      // For local development only
      ssl: false,
      allowPublicKeyRetrieval: true,
    },

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);


// Store all models
const db = {
  Users : initUserModel(sequelize),
  Plans : initPlanModel(sequelize),
  Subscriptions : initSubscriptionModel(sequelize),
  PaymentProvider : initPaymentProviderModel(sequelize),
  PaymentOrder : initPaymentOrderModel(sequelize),
  PaymentTransaction : initPaymentTransactionModel(sequelize),

};

// ==========================================
// USER <-> SUBSCRIPTION
// ==========================================

db.Users.hasMany(db.Subscriptions, {
  foreignKey: 'user_id',
  as: 'subscriptions',
});

db.Subscriptions.belongsTo(db.Users, {
  foreignKey: 'user_id',
  as: 'user',
});


// ==========================================
// PLAN <-> SUBSCRIPTION
// ==========================================

db.Plans.hasMany(db.Subscriptions, {
  foreignKey: 'plan_id',
  as: 'subscriptions',
});

db.Subscriptions.belongsTo(db.Plans, {
  foreignKey: 'plan_id',
  as: 'plan',
});


// ==========================================
// USER <-> PAYMENT ORDER
// ==========================================

db.Users.hasMany(db.PaymentOrder, {
  foreignKey: 'user_id',
  as: 'paymentOrders',
});

db.PaymentOrder.belongsTo(db.Users, {
  foreignKey: 'user_id',
  as: 'user',
});


// ==========================================
// SUBSCRIPTION <-> PAYMENT ORDER
// ==========================================

db.Subscriptions.hasMany(db.PaymentOrder, {
  foreignKey: 'subscription_id',
  as: 'paymentOrders',
});

db.PaymentOrder.belongsTo(db.Subscriptions, {
  foreignKey: 'subscription_id',
  as: 'subscription',
});


// ==========================================
// PAYMENT PROVIDER <-> PAYMENT ORDER
// ==========================================

db.PaymentProvider.hasMany(db.PaymentOrder, {
  foreignKey: 'provider_id',
  as: 'paymentOrders',
});

db.PaymentOrder.belongsTo(db.PaymentProvider, {
  foreignKey: 'provider_id',
  as: 'provider',
});


// ==========================================
// PAYMENT ORDER <-> PAYMENT TRANSACTION
// ==========================================

db.PaymentOrder.hasMany(db.PaymentTransaction, {
  foreignKey: 'order_id',
  as: 'transactions',
});

db.PaymentTransaction.belongsTo(db.PaymentOrder, {
  foreignKey: 'order_id',
  as: 'order',
});


// ==========================================
// USER <-> PAYMENT TRANSACTION
// ==========================================

db.Users.hasMany(db.PaymentTransaction, {
  foreignKey: 'user_id',
  as: 'transactions',
});

db.PaymentTransaction.belongsTo(db.Users, {
  foreignKey: 'user_id',
  as: 'user',
});


// ==========================================
// SUBSCRIPTION <-> PAYMENT TRANSACTION
// ==========================================

db.Subscriptions.hasMany(db.PaymentTransaction, {
  foreignKey: 'subscription_id',
  as: 'transactions',
});

db.PaymentTransaction.belongsTo(db.Subscriptions, {
  foreignKey: 'subscription_id',
  as: 'subscription',
});


// ==========================================
// PAYMENT PROVIDER <-> PAYMENT TRANSACTION
// ==========================================

db.PaymentProvider.hasMany(db.PaymentTransaction, {
  foreignKey: 'provider_id',
  as: 'transactions',
});

db.PaymentTransaction.belongsTo(db.PaymentProvider, {
  foreignKey: 'provider_id',
  as: 'provider',
});


// sequelize.sync({ alter: true, })
//     .then(() => console.log('Database tables synced.'))
//     .catch((error) => console.error('Error syncing database:', error));


db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;