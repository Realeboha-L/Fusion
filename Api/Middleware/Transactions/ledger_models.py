from Api.Middleware.database import db
from datetime import datetime



class TransactionLedger(db.Model):

    __tablename__ = "transaction_ledger"


    ledger_id = db.Column(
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


    account_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "accounts.account_id"
        ),
        nullable=False
    )


    entry_type = db.Column(
        db.Enum(
            "DEBIT",
            "CREDIT"
        ),
        nullable=False
    )


    debit_amount = db.Column(
        db.Numeric(18,2),
        default=0.00
    )


    credit_amount = db.Column(
        db.Numeric(18,2),
        default=0.00
    )


    balance_before = db.Column(
        db.Numeric(18,2),
        nullable=False
    )


    balance_after = db.Column(
        db.Numeric(18,2),
        nullable=False
    )


    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


    transaction = db.relationship(
        "Transaction",
        backref="ledger_entries"
    )