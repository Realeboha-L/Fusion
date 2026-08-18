from Api.Middleware.database import db
from datetime import datetime


# =====================================================
# Account Types
# =====================================================

class AccountType(db.Model):
    __tablename__ = "account_types"

    account_type_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    type_name = db.Column(
        db.String(50),
        nullable=False,
        unique=True
    )

    description = db.Column(
        db.Text
    )

    minimum_balance = db.Column(
        db.Numeric(18, 2),
        default=0.00
    )

    interest_allowed = db.Column(
        db.Boolean,
        default=False
    )

    is_active = db.Column(
        db.Boolean,
        default=True
    )

    accounts = db.relationship(
        "Account",
        back_populates="account_type"
    )


# =====================================================
# Account Status
# =====================================================

class AccountStatus(db.Model):
    __tablename__ = "account_statuses"

    status_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    status_name = db.Column(
        db.String(50),
        nullable=False,
        unique=True
    )

    description = db.Column(
        db.Text
    )

    accounts = db.relationship(
        "Account",
        back_populates="status"
    )


# =====================================================
# Accounts
# =====================================================

class Account(db.Model):
    __tablename__ = "accounts"

    account_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    customer_id = db.Column(
        db.BigInteger,
        nullable=False
    )

    account_type_id = db.Column(
        db.BigInteger,
        db.ForeignKey("account_types.account_type_id"),
        nullable=False
    )

    branch_id = db.Column(
        db.BigInteger,
        nullable=True
    )

    currency_id = db.Column(
        db.BigInteger,
        nullable=False
    )

    account_number = db.Column(
        db.String(30),
        unique=True,
        nullable=False
    )

    account_name = db.Column(
        db.String(120)
    )

    status_id = db.Column(
        db.BigInteger,
        db.ForeignKey("account_statuses.status_id"),
        nullable=False
    )

    opening_date = db.Column(
        db.Date
    )

    closing_date = db.Column(
        db.Date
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

    # -----------------------------
    # Relationships
    # -----------------------------

    account_type = db.relationship(
        "AccountType",
        back_populates="accounts"
    )

    status = db.relationship(
        "AccountStatus",
        back_populates="accounts"
    )

    balance = db.relationship(
        "AccountBalance",
        back_populates="account",
        uselist=False,
        cascade="all, delete-orphan"
    )

    

# =====================================================
# Account Balances
# =====================================================

class AccountBalance(db.Model):
    __tablename__ = "account_balances"

    balance_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    account_id = db.Column(
        db.BigInteger,
        db.ForeignKey("accounts.account_id"),
        nullable=False,
        unique=True
    )

    ledger_balance = db.Column(
        db.Numeric(18, 2),
        default=0.00
    )

    available_balance = db.Column(
        db.Numeric(18, 2),
        default=0.00
    )

    last_updated = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    account = db.relationship(
        "Account",
        back_populates="balance"
    )