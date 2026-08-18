from Api.Middleware.database import db

from Api.Middleware.auth.models import Customer

from Api.Middleware.mpesa.models import (
    MobileMoneyProvider,
    MobileMoneyWallet,
    MobileMoneyWalletStatus,
    WalletTransaction,
    WalletTransactionStatus
)

from Api.Middleware.mpesa.schemas import (
    validate_link_wallet,
    validate_update_wallet
)

from datetime import datetime

from decimal import Decimal

import json
import uuid


# =====================================================
# Generate Transaction Reference
# =====================================================

def generate_reference():

    return (
        "TXN-"
        +
        str(uuid.uuid4())
        .replace("-", "")
        [:12]
        .upper()
    )


# =====================================================
# Link Wallet
# =====================================================

def link_wallet(data):

    valid, error = validate_link_wallet(data)

    if not valid:
        return None, error

    customer = Customer.query.filter_by(
        customer_id=data["customer_id"]
    ).first()

    if not customer:
        return None, "Customer not found"

    provider = MobileMoneyProvider.query.filter_by(
        provider_id=data["provider_id"],
        is_active=True
    ).first()

    if not provider:
        return None, "Provider not found"

    existing = MobileMoneyWallet.query.filter_by(
        phone_number=data["phone_number"]
    ).first()

    if existing:
        return None, "Wallet already linked"

    pending_status = MobileMoneyWalletStatus.query.filter_by(
        status_code="PENDING"
    ).first()

    if not pending_status:
        return None, "Wallet status not configured"

    wallet = MobileMoneyWallet(

        customer_id=data["customer_id"],

        provider_id=data["provider_id"],

        wallet_status_id=
            pending_status.wallet_status_id,

        phone_number=data["phone_number"],

        wallet_name=data.get("wallet_name"),

        is_default=data.get(
            "is_default",
            False
        ),

        is_active=True
    )

    if wallet.is_default:

        MobileMoneyWallet.query.filter_by(
            customer_id=data["customer_id"]
        ).update(
            {"is_default": False}
        )

    db.session.add(wallet)

    db.session.commit()

    return wallet, None


# =====================================================
# Get Wallet
# =====================================================

def get_wallet(wallet_id):

    return MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()


# =====================================================
# Get Customer Wallets
# =====================================================

def get_customer_wallets(customer_id):

    return MobileMoneyWallet.query.filter_by(
        customer_id=customer_id
    ).all()


# =====================================================
# Update Wallet
# =====================================================

def update_wallet(wallet_id, data):

    valid, error = validate_update_wallet(data)

    if not valid:
        return None, error

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return None, "Wallet not found"

    if "wallet_name" in data:

        wallet.wallet_name = data[
            "wallet_name"
        ]

    db.session.commit()

    return wallet, None


# =====================================================
# Set Default Wallet
# =====================================================

def set_default_wallet(wallet_id):

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return None, "Wallet not found"

    MobileMoneyWallet.query.filter_by(
        customer_id=wallet.customer_id
    ).update(
        {"is_default": False}
    )

    wallet.is_default = True

    db.session.commit()

    return wallet, None


# =====================================================
# Activate Wallet
# =====================================================

def activate_wallet(wallet_id):

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return None, "Wallet not found"

    status = MobileMoneyWalletStatus.query.filter_by(
        status_code="VERIFIED"
    ).first()

    if not status:
        return None, "VERIFIED wallet status not configured"

    wallet.wallet_status_id = (
        status.wallet_status_id
    )

    wallet.is_active = True

    db.session.commit()

    return wallet, None


# =====================================================
# Deactivate Wallet
# =====================================================

def deactivate_wallet(wallet_id):

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return None, "Wallet not found"

    status = MobileMoneyWalletStatus.query.filter_by(
        status_code="BLOCKED"
    ).first()

    if not status:
        return None, "BLOCKED wallet status not configured"

    wallet.wallet_status_id = (
        status.wallet_status_id
    )

    wallet.is_active = False

    db.session.commit()

    return wallet, None


# =====================================================
# Delete Wallet
# =====================================================

def delete_wallet(wallet_id):

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return "Wallet not found"

    db.session.delete(wallet)

    db.session.commit()

    return "Wallet deleted successfully"


# =====================================================
# M-Pesa Deposit
# =====================================================

def mpesa_deposit(data):

    from Api.Middleware.accounts.models import (
        Account,
        AccountBalance
    )

    from Api.Middleware.Transactions.models import (
        Transaction
    )

    from Api.Middleware.Transactions.ledger_models import (
        TransactionLedger
    )

    from Api.Middleware.mpesa.mpesa_service import (
        MpesaService
    )

    account_id = data.get("account_id")

    wallet_id = data.get("wallet_id")

    amount = data.get("amount")

    if not account_id:
        return None, "Account ID is required"

    if not wallet_id:
        return None, "Wallet ID is required"

    if not amount:
        return None, "Amount is required"

    try:

        amount = Decimal(str(amount))

    except Exception:

        return None, "Invalid amount"

    if amount <= 0:

        return None, (
            "Amount must be greater than zero"
        )

    account = Account.query.filter_by(
        account_id=account_id
    ).first()

    if not account:
        return None, "Account not found"

    balance = AccountBalance.query.filter_by(
        account_id=account.account_id
    ).first()

    if not balance:
        return None, "Account balance missing"

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:
        return None, "Wallet not found"

    if not wallet.is_active:
        return None, "Wallet is not active"

    if wallet.customer_id != account.customer_id:
        return None, (
            "Wallet does not belong to account owner"
        )

    try:

        mpesa_result = MpesaService.c2b_payment(

            amount=amount,

            phone_number=wallet.phone_number,

            reference=data.get(
                "reference"
            ) or generate_reference(),

            description=data.get(
                "narration",
                "M-Pesa deposit"
            )
        )

    except Exception as e:

        return None, str(e)

    if not mpesa_result:

        return None, "Empty M-Pesa response"

    if not mpesa_result.get("success"):

        return None, {
            "message":
                "M-Pesa payment failed",

            "mpesa_response":
                mpesa_result
        }

    mpesa_data = mpesa_result.get(
        "data",
        {}
    )

    provider_transaction_id = (
        mpesa_data.get(
            "output_TransactionID"
        )
    )

    conversation_id = (
        mpesa_data.get(
            "output_ConversationID"
        )
    )

    if not provider_transaction_id:

        return None, (
            "M-Pesa transaction ID missing"
        )

    try:

        balance_before = (
            balance.available_balance
        )

        balance.available_balance += amount

        balance.ledger_balance += amount

        transaction = Transaction(

            transaction_reference=
                data.get(
                    "reference"
                ) or generate_reference(),

            transaction_type_id=1,

            transaction_status_id=3,

            transaction_channel_id=2,

            priority_id=2,

            destination_account_id=
                account.account_id,

            currency_id=
                account.currency_id,

            amount=amount,

            fee_amount=0,

            tax_amount=0,

            exchange_rate=1,

            destination_balance_before=
                balance_before,

            destination_balance_after=
                balance.available_balance,

            narration=
                data.get(
                    "narration",
                    "M-Pesa deposit"
                ),

            transaction_date=
                datetime.utcnow(),

            completed_at=
                datetime.utcnow()
        )

        db.session.add(transaction)

        db.session.flush()

        ledger = TransactionLedger(

            transaction_id=
                transaction.transaction_id,

            account_id=
                account.account_id,

            entry_type="CREDIT",

            debit_amount=0,

            credit_amount=amount,

            balance_before=
                balance_before,

            balance_after=
                balance.available_balance
        )

        db.session.add(ledger)

        wallet_status = (
            WalletTransactionStatus.query.filter_by(
                status_code="SUCCESS"
            ).first()
        )

        if not wallet_status:

            db.session.rollback()

            return None, (
                "Wallet transaction status "
                "SUCCESS not configured"
            )

        wallet_transaction = WalletTransaction(

            transaction_id=
                transaction.transaction_id,

            wallet_id=
                wallet.wallet_id,

            wallet_transaction_status_id=
                wallet_status.wallet_transaction_status_id,

            provider_reference=
                provider_transaction_id,

            provider_request_id=
                conversation_id,

            provider_response=
                json.dumps(mpesa_data)
        )

        db.session.add(wallet_transaction)

        db.session.commit()

        return transaction, None

    except Exception as e:

        db.session.rollback()

        return None, str(e)


# =====================================================
# M-Pesa Withdrawal
# =====================================================

def mpesa_withdrawal(data):

    from Api.Middleware.accounts.models import (
        Account,
        AccountBalance
    )

    from Api.Middleware.Transactions.models import (
        Transaction
    )

    from Api.Middleware.Transactions.ledger_models import (
        TransactionLedger
    )

    from Api.Middleware.mpesa.mpesa_service import (
        MpesaService
    )

    account_id = data.get("account_id")

    wallet_id = data.get("wallet_id")

    amount = data.get("amount")

    if not account_id:

        return None, "Account ID is required"

    if not wallet_id:

        return None, "Wallet ID is required"

    if not amount:

        return None, "Amount is required"

    try:

        amount = Decimal(str(amount))

    except Exception:

        return None, "Invalid amount"

    if amount <= 0:

        return None, (
            "Amount must be greater than zero"
        )

    # -------------------------------------------------
    # Account
    # -------------------------------------------------

    account = Account.query.filter_by(
        account_id=account_id
    ).first()

    if not account:

        return None, "Account not found"

    # -------------------------------------------------
    # Balance
    # -------------------------------------------------

    balance = AccountBalance.query.filter_by(
        account_id=account.account_id
    ).first()

    if not balance:

        return None, "Account balance missing"

    # -------------------------------------------------
    # Check funds BEFORE calling M-Pesa
    # -------------------------------------------------

    if balance.available_balance < amount:

        return None, "Insufficient funds"

    # -------------------------------------------------
    # Wallet
    # -------------------------------------------------

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=wallet_id
    ).first()

    if not wallet:

        return None, "Wallet not found"

    if not wallet.is_active:

        return None, "Wallet is not active"

    if wallet.customer_id != account.customer_id:

        return None, (
            "Wallet does not belong to account owner"
        )

    # -------------------------------------------------
    # Reference
    # -------------------------------------------------

    reference = (
        data.get("reference")
        or generate_reference()
    )

    # -------------------------------------------------
    # Call M-Pesa B2C
    # -------------------------------------------------

    try:

        mpesa_result = MpesaService.b2c_payment(

            amount=amount,

            phone_number=
                wallet.phone_number,

            reference=reference,

            description=data.get(
                "narration",
                "M-Pesa withdrawal"
            )
        )

    except Exception as e:

        return None, str(e)

    # -------------------------------------------------
    # Check response
    # -------------------------------------------------

    if not mpesa_result:

        return None, (
            "Empty M-Pesa response"
        )

    if not mpesa_result.get("success"):

        return None, {

            "message":
                "M-Pesa withdrawal failed",

            "mpesa_response":
                mpesa_result
        }

    mpesa_data = mpesa_result.get(
        "data",
        {}
    )

    provider_transaction_id = (
        mpesa_data.get(
            "output_TransactionID"
        )
    )

    conversation_id = (
        mpesa_data.get(
            "output_ConversationID"
        )
    )

    if not provider_transaction_id:

        return None, (
            "M-Pesa transaction ID missing"
        )

    # -------------------------------------------------
    # Database transaction
    # -------------------------------------------------

    try:

        balance_before = (
            balance.available_balance
        )

        balance.available_balance -= amount

        balance.ledger_balance -= amount

        transaction = Transaction(

            transaction_reference=
                reference,

            transaction_type_id=2,
            # WITHDRAWAL

            transaction_status_id=3,
            # COMPLETED

            transaction_channel_id=2,
            # MOBILE

            priority_id=2,

            source_account_id=
                account.account_id,

            currency_id=
                account.currency_id,

            amount=amount,

            fee_amount=0,

            tax_amount=0,

            exchange_rate=1,

            source_balance_before=
                balance_before,

            source_balance_after=
                balance.available_balance,

            narration=
                data.get(
                    "narration",
                    "M-Pesa withdrawal"
                ),

            transaction_date=
                datetime.utcnow(),

            completed_at=
                datetime.utcnow()
        )

        db.session.add(transaction)

        db.session.flush()

        # -------------------------------------------------
        # Ledger DEBIT
        # -------------------------------------------------

        ledger = TransactionLedger(

            transaction_id=
                transaction.transaction_id,

            account_id=
                account.account_id,

            entry_type="DEBIT",

            debit_amount=amount,

            credit_amount=0,

            balance_before=
                balance_before,

            balance_after=
                balance.available_balance
        )

        db.session.add(ledger)

        # -------------------------------------------------
        # Wallet transaction status
        # -------------------------------------------------

        wallet_status = (
            WalletTransactionStatus.query.filter_by(
                status_code="SUCCESS"
            ).first()
        )

        if not wallet_status:

            db.session.rollback()

            return None, (
                "Wallet transaction status "
                "SUCCESS not configured"
            )

        # -------------------------------------------------
        # Wallet transaction
        # -------------------------------------------------

        wallet_transaction = WalletTransaction(

            transaction_id=
                transaction.transaction_id,

            wallet_id=
                wallet.wallet_id,

            wallet_transaction_status_id=
                wallet_status.wallet_transaction_status_id,

            provider_reference=
                provider_transaction_id,

            provider_request_id=
                conversation_id,

            provider_response=
                json.dumps(mpesa_data)
        )

        db.session.add(
            wallet_transaction
        )

        db.session.commit()

        return transaction, None

    except Exception as e:

        db.session.rollback()

        return None, str(e)
def get_active_providers():

    return MobileMoneyProvider.query.filter_by(
        is_active=True
    ).all()