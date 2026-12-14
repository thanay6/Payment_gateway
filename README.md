# Payment_gateway
multiple payment gateways stripe razorpay paypal etc
# Multi-Purpose Payment Gateway

## 1. Project Overview

A multi-purpose payment gateway backend designed to integrate multiple payment service providers through a common payment architecture.

The initial implementation focuses on **Razorpay**, with an architecture that allows future integration of Stripe, PayPal, and other payment providers without changing the core business logic.

The first phase focuses on subscription-based payments, payment orders, transaction management, and webhook processing.

### Objectives

- Build a provider-independent payment architecture.
- Implement user and subscription management.
- Support monthly and yearly subscription plans.
- Integrate Razorpay for payment processing.
- Maintain payment orders and transaction history.
- Implement secure payment verification.
- Handle payment events using webhooks.
- Support automatic recurring subscriptions.
- Prepare the architecture for future payment providers.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| TypeScript | Type safety |
| Express.js | REST API framework |
| MySQL | Relational database |
| Sequelize | ORM |
| Razorpay | Payment provider |
| Redis | Future caching and background processing |
| JWT | Authentication |
| Joi / Zod | Request validation |

---

## 3. Project Scope – Phase 1

### Included

1. User registration and authentication.
2. Subscription plan management.
3. User subscription management.
4. Payment order creation.
5. Payment transaction management.
6. Razorpay integration.
7. Razorpay payment verification.
8. Razorpay subscription integration.
9. Webhook handling.
10. Subscription lifecycle management.

### Future Scope

- Stripe integration.
- PayPal integration.
- Multiple payment provider support.
- Refund management.
- Advanced billing and invoicing.
- Multi-currency support.
- Payment analytics and reporting.

---

## 4. Payment Architecture

The application owns the business logic, while the payment provider handles the actual payment processing.


                    CLIENT APPLICATION
                           |
                           |
                    BACKEND API
                           |
                  BUSINESS SERVICES
                           |
             +-------------+-------------+
             |             |             |
         Users         Plans       Subscriptions
             |             |             |
             +-------------+-------------+
                           |
                     PAYMENT SERVICE
                           |
                   PAYMENT PROVIDER
                           |
                       RAZORPAY
                           |
                    PAYMENT CHECKOUT
                           |
                     PAYMENT RESULT
                           |
                     RAZORPAY WEBHOOK
                           |
                  WEBHOOK PROCESSOR
                           |
                  UPDATE TRANSACTIONS
                           |
                 UPDATE SUBSCRIPTION


### Architectural Principle

The application should never depend directly on Razorpay-specific response structures throughout its business logic.

Instead, a common payment provider interface will abstract provider-specific operations.

---

## 5. Database Design

The initial database consists of eight primary tables.

| Table | Responsibility |
|---|---|
| users | Application user information |
| plans | Subscription plan definitions |
| user_subscriptions | User subscription records |
| payment_providers | Supported payment providers |
| payment_orders | Payment order requests |
| payment_transactions | Individual payment attempts |
| provider_subscriptions | External provider subscription references |
| webhook_events | Incoming webhook event tracking |

### 5.1 Users

Stores application users.

| Column | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email |
| password_hash | Hashed password |
| status | ACTIVE / BLOCKED |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

### 5.2 Plans

Stores subscription plans available in the application.

| Column | Description |
|---|---|
| id | Primary key |
| name | Plan name |
| description | Plan description |
| amount | Amount in smallest currency unit |
| currency | INR, USD, etc. |
| billing_interval | DAY / WEEK / MONTH / YEAR |
| interval_count | Billing interval multiplier |
| trial_days | Trial duration |
| is_active | Plan availability |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

Example:

| Plan | Amount | Interval |
|---|---:|---|
| Basic | 19900 | MONTH |
| Pro | 49900 | MONTH |
| Premium | 99900 | YEAR |

All monetary values are stored as integer amounts in the smallest currency unit.

For example, ₹499 = 49900 paise.

### 5.3 User Subscriptions

Connects users with their selected subscription plans.

| Column | Description |
|---|---|
| id | Primary key |
| user_id | FK → users.id |
| plan_id | FK → plans.id |
| status | Subscription status |
| amount | Subscription price snapshot |
| currency | Subscription currency |
| billing_interval | Billing interval snapshot |
| start_date | Subscription start |
| current_period_start | Current billing period start |
| current_period_end | Current billing period end |
| next_billing_date | Expected next billing date |
| cancelled_at | Cancellation timestamp |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

A user can have multiple subscription records over time.

The application should preserve historical subscriptions instead of overwriting them.

### 5.4 Payment Providers

Stores supported payment provider configurations and identification.

| Column | Description |
|---|---|
| id | Primary key |
| name | razorpay / stripe / paypal |
| is_active | Provider availability |
| environment | TEST / LIVE |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

Provider credentials must be stored securely using environment variables or a secrets manager.

### 5.5 Payment Orders

Stores payment requests initiated by the application.

| Column | Description |
|---|---|
| id | Primary key |
| user_id | FK → users.id |
| subscription_id | FK → user_subscriptions.id, nullable |
| provider_id | FK → payment_providers.id |
| provider_order_id | External provider order ID |
| amount | Order amount |
| currency | Currency |
| status | Order status |
| receipt | Internal receipt reference |
| idempotency_key | Duplicate request protection |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

An internal order ID must remain independent of the Razorpay order ID.

### 5.6 Payment Transactions

Stores individual payment attempts and their outcomes.

| Column | Description |
|---|---|
| id | Primary key |
| order_id | FK → payment_orders.id, nullable |
| subscription_id | FK → user_subscriptions.id |
| user_id | FK → users.id |
| provider_id | FK → payment_providers.id |
| provider_payment_id | External payment ID |
| amount | Transaction amount |
| currency | Currency |
| payment_method | UPI / CARD / NETBANKING |
| status | Transaction status |
| failure_reason | Payment failure details |
| paid_at | Payment timestamp |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

One payment order can have multiple payment attempts.

A recurring subscription can also have multiple successful transactions across billing periods.

### 5.7 Provider Subscriptions

Maps internal subscriptions to external provider subscriptions.

| Column | Description |
|---|---|
| id | Primary key |
| subscription_id | FK → user_subscriptions.id |
| provider_id | FK → payment_providers.id |
| provider_subscription_id | External subscription ID |
| provider_plan_id | External plan ID |
| provider_customer_id | External customer ID |
| status | Provider-side subscription status |
| created_at | Creation timestamp |
| updated_at | Updated timestamp |

This table separates the application's subscription model from provider-specific subscription identifiers.

### 5.8 Webhook Events

Stores webhook events received from payment providers.

| Column | Description |
|---|---|
| id | Primary key |
| provider_id | FK → payment_providers.id |
| provider_event_id | Unique external event ID |
| event_type | Event name |
| payload | Original webhook JSON |
| processing_status | PENDING / PROCESSED / FAILED |
| processed_at | Processing timestamp |
| created_at | Creation timestamp |

Webhook events must be processed idempotently to prevent duplicate payment processing.

---

## 6. Entity Relationship Diagram (ER Diagram)

The following diagram represents the initial database relationships.

```mermaid
erDiagram

    USERS ||--o{ USER_SUBSCRIPTIONS : owns
    PLANS ||--o{ USER_SUBSCRIPTIONS : defines

    USERS ||--o{ PAYMENT_ORDERS : creates
    USER_SUBSCRIPTIONS o|--o{ PAYMENT_ORDERS : generates

    PAYMENT_PROVIDERS ||--o{ PAYMENT_ORDERS : processes

    PAYMENT_ORDERS o|--o{ PAYMENT_TRANSACTIONS : has_attempts
    USERS ||--o{ PAYMENT_TRANSACTIONS : makes
    USER_SUBSCRIPTIONS o|--o{ PAYMENT_TRANSACTIONS : records
    PAYMENT_PROVIDERS ||--o{ PAYMENT_TRANSACTIONS : processes

    USER_SUBSCRIPTIONS ||--o{ PROVIDER_SUBSCRIPTIONS : maps
    PAYMENT_PROVIDERS ||--o{ PROVIDER_SUBSCRIPTIONS : provides

    PAYMENT_PROVIDERS ||--o{ WEBHOOK_EVENTS : receives

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum status
        datetime created_at
        datetime updated_at
    }

    PLANS {
        bigint id PK
        varchar name
        text description
        bigint amount
        varchar currency
        enum billing_interval
        int interval_count
        int trial_days
        boolean is_active
    }

    USER_SUBSCRIPTIONS {
        bigint id PK
        bigint user_id FK
        bigint plan_id FK
        enum status
        bigint amount
        varchar currency
        enum billing_interval
        datetime start_date
        datetime current_period_start
        datetime current_period_end
        datetime next_billing_date
        datetime cancelled_at
    }

    PAYMENT_PROVIDERS {
        bigint id PK
        varchar name UK
        boolean is_active
        enum environment
    }

    PAYMENT_ORDERS {
        bigint id PK
        bigint user_id FK
        bigint subscription_id FK
        bigint provider_id FK
        varchar provider_order_id
        bigint amount
        varchar currency
        enum status
        varchar receipt
        varchar idempotency_key
    }

    PAYMENT_TRANSACTIONS {
        bigint id PK
        bigint order_id FK
        bigint subscription_id FK
        bigint user_id FK
        bigint provider_id FK
        varchar provider_payment_id
        bigint amount
        varchar currency
        varchar payment_method
        enum status
        text failure_reason
        datetime paid_at
    }

    PROVIDER_SUBSCRIPTIONS {
        bigint id PK
        bigint subscription_id FK
        bigint provider_id FK
        varchar provider_subscription_id
        varchar provider_plan_id
        varchar provider_customer_id
        varchar status
    }

    WEBHOOK_EVENTS {
        bigint id PK
        bigint provider_id FK
        varchar provider_event_id UK
        varchar event_type
        json payload
        enum processing_status
        datetime processed_at
    }
```

---

## 7. Payment Provider Abstraction

The application will use a common interface for all payment providers.

### PaymentProvider Interface

```typescript
interface PaymentProvider {

    createOrder(data: CreateOrderDTO): Promise<any>;

    fetchPayment(paymentId: string): Promise<any>;

    verifyPaymentSignature(data: any): boolean;

    createSubscription(
        data: CreateSubscriptionDTO
    ): Promise<any>;

    cancelSubscription(
        subscriptionId: string
    ): Promise<any>;

    verifyWebhookSignature(
        payload: Buffer,
        signature: string
    ): boolean;
}
```

### Provider Implementations

```text
PaymentProvider
       |
       |
  +----+------------------+
  |                       |
RazorpayProvider      StripeProvider
  |
  |
PayPalProvider
```

Each provider implements the common interface using its own SDK and API.

Provider capabilities must also be considered because different providers can have different subscription, authorization, and payment lifecycles.

---

## 8. Razorpay Integration

Razorpay is the first payment provider in this project.

Two payment approaches will be supported.

### 8.1 Razorpay Orders API

Used for one-time payments.

Flow:

1. User selects a product or payment amount.
2. Backend creates an internal payment order.
3. Backend creates a Razorpay order.
4. Store the Razorpay order ID.
5. Frontend opens Razorpay Checkout.
6. User completes payment.
7. Backend verifies payment signature.
8. Backend confirms captured payment status.
9. Transaction is marked successful.

Use cases:

- One-time purchases.
- Invoice payments.
- Credits and wallet top-ups.
- Manual subscription renewals.

### 8.2 Razorpay Subscriptions API

Used for automatic recurring payments.

Flow:

1. User selects a subscription plan.
2. Backend identifies the corresponding Razorpay plan.
3. Backend creates an internal subscription.
4. Backend creates a Razorpay subscription.
5. Store the external subscription ID.
6. Frontend opens Razorpay Checkout for authorization.
7. Customer authorizes recurring payments.
8. Razorpay manages recurring billing.
9. Razorpay sends subscription and payment webhooks.
10. Backend updates subscription and transaction records.

Use cases:

- Monthly SaaS subscriptions.
- Yearly memberships.
- Recurring service payments.

### Important Difference

Razorpay Orders and Razorpay Subscriptions are separate integration flows.

A normal order is not the mechanism for automatically charging a customer every month.

For automatic recurring billing, use Razorpay Subscriptions API.

---

## 9. Payment Status Management

### Subscription Status

```typescript
enum SubscriptionStatus {
    PENDING = "PENDING",
    ACTIVE = "ACTIVE",
    PAST_DUE = "PAST_DUE",
    PAUSED = "PAUSED",
    CANCELLED = "CANCELLED",
    EXPIRED = "EXPIRED"
}
```

### Payment Order Status

```typescript
enum PaymentOrderStatus {
    CREATED = "CREATED",
    ATTEMPTED = "ATTEMPTED",
    PAID = "PAID",
    FAILED = "FAILED",
    CANCELLED = "CANCELLED"
}
```

### Payment Transaction Status

```typescript
enum TransactionStatus {
    CREATED = "CREATED",
    AUTHORIZED = "AUTHORIZED",
    CAPTURED = "CAPTURED",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED"
}
```

The application should maintain its own normalized statuses and map external provider statuses to them.

---

## 10. API Endpoints

### User APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/users/register | Register user |
| POST | /api/users/login | Login user |

### Plan APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/plans | Get available plans |
| POST | /api/plans | Create plan |
| PUT | /api/plans/:id | Update plan |
| DELETE | /api/plans/:id | Deactivate plan |

### Subscription APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/subscriptions | Subscribe to plan |
| GET | /api/subscriptions/me | Get user's subscriptions |
| GET | /api/subscriptions/:id | Get subscription details |
| POST | /api/subscriptions/:id/cancel | Cancel subscription |

### Payment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/payments/orders | Create payment order |
| POST | /api/payments/verify | Verify payment |
| GET | /api/payments/transactions | Get transaction history |

### Webhook APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/webhooks/razorpay | Receive Razorpay webhooks |

---

## 11. Security and Reliability

Payment systems require additional security and consistency measures.

1. Never trust frontend payment status.
2. Verify Razorpay payment signatures on the backend.
3. Verify webhook signatures using the original raw request body.
4. Use idempotency keys to prevent duplicate order creation.
5. Store unique provider payment and webhook event IDs.
6. Use database transactions when updating related payment records.
7. Validate payment amount and currency.
8. Never store card numbers, CVVs, or sensitive payment credentials.
9. Keep provider secrets in environment variables or a secrets manager.
10. Never delete historical payment transactions.
11. Handle duplicate and out-of-order webhook events safely.
12. Do not activate subscriptions until the appropriate payment or authorization condition is confirmed.

---

## 12. Suggested Project Structure

```text
payment-gateway/
│
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── razorpay.config.ts
│   │   └── environment.ts
│   │
│   ├── modules/
│   │   ├── users/
│   │   ├── plans/
│   │   ├── subscriptions/
│   │   ├── payments/
│   │   ├── providers/
│   │   │   └── razorpay/
│   │   └── webhooks/
│   │
│   ├── database/
│   │   ├── models/
│   │   ├── migrations/
│   │   └── seeders/
│   │
│   ├── shared/
│   │   ├── enums/
│   │   ├── errors/
│   │   ├── middleware/
│   │   └── utils/
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 13. Environment Variables

Example `.env.example`:

```env
NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=payment_gateway
DB_USER=root
DB_PASSWORD=

JWT_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Never commit actual credentials to Git.

---

## 14. Development Roadmap

### Phase 1 – Database Foundation

- [ ] Initialize Node.js and TypeScript.
- [ ] Configure Express.
- [ ] Configure MySQL and Sequelize.
- [ ] Create users model and migration.
- [ ] Create plans model and migration.
- [ ] Create user_subscriptions model and migration.
- [ ] Create payment_providers model and migration.
- [ ] Create payment_orders model and migration.
- [ ] Create payment_transactions model and migration.
- [ ] Create provider_subscriptions model and migration.
- [ ] Create webhook_events model and migration.
- [ ] Configure database associations and indexes.

### Phase 2 – Subscription Management

- [ ] Implement user authentication.
- [ ] Implement plan management.
- [ ] Implement subscription creation.
- [ ] Implement subscription status management.
- [ ] Implement subscription cancellation.
- [ ] Implement subscription history.

### Phase 3 – Razorpay Integration

- [ ] Create Razorpay test account.
- [ ] Configure Razorpay SDK.
- [ ] Implement provider abstraction.
- [ ] Integrate Razorpay Orders API.
- [ ] Implement payment verification.
- [ ] Integrate Razorpay Subscriptions API.
- [ ] Implement provider subscription mapping.

### Phase 4 – Webhook Processing

- [ ] Configure Razorpay webhooks.
- [ ] Verify webhook signatures.
- [ ] Store webhook events.
- [ ] Implement duplicate event protection.
- [ ] Process successful payment events.
- [ ] Process failed payment events.
- [ ] Handle subscription lifecycle events.
- [ ] Update internal subscription and transaction statuses.

### Phase 5 – Testing

- [ ] Successful payment.
- [ ] Failed payment.
- [ ] Multiple payment attempts.
- [ ] Duplicate webhook delivery.
- [ ] Subscription authorization.
- [ ] Automatic renewal.
- [ ] Subscription cancellation.
- [ ] Payment and subscription status consistency.

---

## 15. Official Razorpay Documentation

- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Orders API](https://razorpay.com/docs/api/orders/)
- [Razorpay Subscriptions](https://razorpay.com/docs/payments/subscriptions/)
- [Razorpay Webhooks](https://razorpay.com/docs/webhooks/)
- [Razorpay Payment Verification](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/)

---

## 16. Final Architecture Decision

The first implementation will use:

- MySQL as the primary database.
- Sequelize for database operations.
- A provider-independent payment service.
- Razorpay as the initial payment provider.
- Razorpay Orders API for one-time payments.
- Razorpay Subscriptions API for automatic recurring payments.
- Webhooks for payment and subscription lifecycle updates.

**Core design principle:**

Our database and business logic should remain independent of the payment provider. Razorpay is an integration, not the foundation of the entire application.

Future providers such as Stripe and PayPal should be added through the provider abstraction without redesigning the existing subscription and transaction tables.

**Project status: Architecture and Phase 1 requirements defined. Implementation pending.**