# Fusion

Fusion is a digital banking and mobile-money application designed to provide customers with a unified platform for managing bank accounts, mobile-money wallets, deposits, withdrawals, and financial transactions.

The project combines a Python/Flask backend with a React Native/Expo mobile application and integrates M-Pesa services for mobile-money transactions.

---

## Features

### Authentication

- User registration and login
- JWT-based authentication
- Protected API routes
- Persistent authentication on the mobile application
- User roles
- Customer account information
- Secure logout and authentication state management

### Bank Accounts

- Open bank accounts
- View account information
- View account balances
- View account summaries
- Freeze accounts
- Close accounts
- View transaction history
- View recent transactions
- Generate account statements

### Transactions

Fusion supports several types of financial transactions:

- Deposits
- Withdrawals
- Transfers
- Transaction references
- Transaction status tracking
- Transaction dates
- Account-based transaction history

### Mobile Money

The application integrates M-Pesa to provide mobile-money functionality.

Users can:

- View available mobile-money providers
- Link an M-Pesa wallet
- View linked wallets
- Set a default wallet
- Activate a wallet
- Deactivate a wallet
- Update wallet information
- Delete a wallet
- Deposit money through M-Pesa
- Withdraw money through M-Pesa

### M-Pesa Integration

Fusion integrates with the M-Pesa sandbox API and supports:

- C2B payments for deposits
- B2C payments for withdrawals
- M-Pesa session generation
- Encrypted session authentication
- Transaction references
- Conversation IDs
- Transaction status queries
- Provider management

The current implementation uses the M-Pesa sandbox environment for development and testing.

---

## Phase 4: Financial Controls

The next phase of the project focuses on strengthening the platform with financial-control and compliance capabilities.

Planned components include:

### Reconciliation

The reconciliation system will compare internal Fusion transactions with transactions received from external payment providers.

Planned functionality:

- Transaction matching
- Unmatched transaction detection
- Reconciliation status
- Settlement tracking
- Failed transaction identification
- Provider transaction references
- Reconciliation reports

### Fraud Detection

Fusion will introduce mechanisms for identifying potentially suspicious transactions.

Potential indicators include:

- Unusually large transactions
- Unusual transaction frequency
- Multiple transactions within a short period
- Suspicious withdrawal patterns
- Repeated failed transactions
- Unusual wallet activity

### KYC / AML

The compliance layer will support customer verification and anti-money-laundering controls.

Planned functionality includes:

- Customer identity verification
- KYC status
- Customer risk classification
- AML monitoring
- Suspicious transaction flagging
- Compliance review
- Transaction monitoring

### Audit Logs

The audit system will record important actions performed within Fusion.

Examples include:

- User login
- User logout
- Account creation
- Account updates
- Wallet linking
- Wallet activation/deactivation
- Deposits
- Withdrawals
- Transfers
- Administrative actions
- Compliance actions

Audit records will help provide traceability and accountability across the platform.

---

# Technology Stack

## Backend

- Python
- Flask
- Flask-JWT-Extended
- SQLAlchemy
- REST APIs
- Requests

## Mobile Application

- React Native
- Expo
- Expo Router
- TypeScript
- Axios

## Database

The backend uses a relational database for:

- Users
- Customers
- Accounts
- Transactions
- Mobile-money providers
- Wallets
- Financial records

## External Services

- M-Pesa Sandbox API

---

# Project Structure

```text
Fusion/
│
├── Api/
│   │
│   ├── Middleware/
│   │   └── mpesa/
│   │
│   ├── routes/
│   │
│   ├── models/
│   │
│   └── ...
│
├── Mobileapp/
│   │
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── services/
│   ├── assets/
│   └── ...
│
├── .gitignore
├── README.md
└── ...
