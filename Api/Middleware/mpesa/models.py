from Api.Middleware.database import db
from datetime import datetime


# =====================================================
# Mobile Money Provider
# =====================================================

class MobileMoneyProvider(db.Model):

    __tablename__ = "mobile_money_providers"


    provider_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    provider_code = db.Column(
        db.String(30),
        unique=True,
        nullable=False
    )


    provider_name = db.Column(
        db.String(100),
        nullable=False
    )


    country = db.Column(
        db.String(100)
    )


    currency_code = db.Column(
        db.String(10)
    )


    api_environment = db.Column(
        db.Enum(
            "SANDBOX",
            "PRODUCTION"
        ),
        default="SANDBOX"
    )


    is_active = db.Column(
        db.Boolean,
        default=True
    )


    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )



# =====================================================
# Wallet Status
# =====================================================

class MobileMoneyWalletStatus(db.Model):

    __tablename__ = "mobile_money_wallet_statuses"


    wallet_status_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    status_code = db.Column(
        db.String(30),
        unique=True
    )


    status_name = db.Column(
        db.String(100)
    )


    description = db.Column(
        db.Text
    )



# =====================================================
# Mobile Money Wallet
# =====================================================

class MobileMoneyWallet(db.Model):

    __tablename__ = "mobile_money_wallets"


    wallet_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    customer_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "customers.customer_id"
        ),
        nullable=False
    )


    provider_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "mobile_money_providers.provider_id"
        ),
        nullable=False
    )


    wallet_status_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "mobile_money_wallet_statuses.wallet_status_id"
        ),
        nullable=False
    )


    phone_number = db.Column(
        db.String(20),
        unique=True,
        nullable=False
    )


    wallet_name = db.Column(
        db.String(150)
    )


    is_default = db.Column(
        db.Boolean,
        default=False
    )


    is_active = db.Column(
        db.Boolean,
        default=True
    )


    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )


    provider = db.relationship(
        "MobileMoneyProvider",
        backref="wallets"
    )


    wallet_status = db.relationship(
        "MobileMoneyWalletStatus",
        backref="wallets"
    )



# =====================================================
# Wallet Transaction Status
# =====================================================

class WalletTransactionStatus(db.Model):

    __tablename__ = "wallet_transaction_statuses"


    wallet_transaction_status_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    status_code = db.Column(
        db.String(30),
        unique=True
    )


    status_name = db.Column(
        db.String(100)
    )



# =====================================================
# Wallet Transaction
# =====================================================

class WalletTransaction(db.Model):

    __tablename__ = "wallet_transactions"


    wallet_transaction_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    transaction_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "transactions.transaction_id"
        ),
        nullable=False
    )


    wallet_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "mobile_money_wallets.wallet_id"
        ),
        nullable=False
    )


    wallet_transaction_status_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "wallet_transaction_statuses.wallet_transaction_status_id"
        ),
        nullable=False
    )


    provider_reference = db.Column(
        db.String(100)
    )


    provider_request_id = db.Column(
        db.String(100)
    )


    provider_response = db.Column(
        db.Text
    )


    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


    wallet = db.relationship(
        "MobileMoneyWallet",
        backref="wallet_transactions"
    )


    wallet_status = db.relationship(
        "WalletTransactionStatus",
        backref="wallet_transactions"
    )


    transaction = db.relationship(
        "Transaction",
        backref="wallet_transaction"
    )