from Api.Middleware.database import db
from datetime import datetime


class TransactionType(db.Model):
    __tablename__ = "transaction_types"

    transaction_type_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    transaction_type_code = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    transaction_type_name = db.Column(
        db.String(100),
        nullable=False
    )

    description = db.Column(
        db.Text
    )

    is_financial = db.Column(
        db.Boolean,
        default=True
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class TransactionStatus(db.Model):

    __tablename__ = "transaction_statuses"

    transaction_status_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    status_code = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    status_name = db.Column(
        db.String(100),
        nullable=False
    )

    description = db.Column(
        db.Text
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class TransactionChannel(db.Model):

    __tablename__ = "transaction_channels"

    transaction_channel_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    channel_code = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    channel_name = db.Column(
        db.String(100),
        nullable=False
    )

    description = db.Column(
        db.Text
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class Transaction(db.Model):

    __tablename__ = "transactions"


    transaction_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    transaction_reference = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )


    transaction_type_id = db.Column(
        db.BigInteger,
        nullable=False
    )


    transaction_status_id = db.Column(
        db.BigInteger,
        nullable=False
    )


    transaction_channel_id = db.Column(
        db.BigInteger,
        nullable=False
    )


    priority_id = db.Column(
        db.BigInteger,
        default=2
    )


    source_account_id = db.Column(
        db.BigInteger
    )


    destination_account_id = db.Column(
        db.BigInteger
    )


    initiated_by_customer_id = db.Column(
        db.BigInteger
    )


    processed_by_employee_id = db.Column(
        db.BigInteger
    )


    currency_id = db.Column(
        db.BigInteger,
        nullable=False
    )


    amount = db.Column(
        db.Numeric(18,2),
        nullable=False
    )


    fee_amount = db.Column(
        db.Numeric(18,2),
        default=0
    )


    tax_amount = db.Column(
        db.Numeric(18,2),
        default=0
    )


    exchange_rate = db.Column(
        db.Numeric(18,8),
        default=1
    )


    source_balance_before = db.Column(
        db.Numeric(18,2)
    )


    source_balance_after = db.Column(
        db.Numeric(18,2)
    )


    destination_balance_before = db.Column(
        db.Numeric(18,2)
    )


    destination_balance_after = db.Column(
        db.Numeric(18,2)
    )


    narration = db.Column(
        db.String(255)
    )


    customer_reference = db.Column(
        db.String(100)
    )


    external_reference = db.Column(
        db.String(100)
    )


    is_reversible = db.Column(
        db.Boolean,
        default=True
    )


    reversal_transaction_id = db.Column(
        db.BigInteger
    )


    transaction_date = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


    value_date = db.Column(
        db.Date
    )


    completed_at = db.Column(
        db.DateTime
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