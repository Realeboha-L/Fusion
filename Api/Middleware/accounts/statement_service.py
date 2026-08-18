from Api.Middleware.database import db

from Api.Middleware.accounts.models import (
    Account
)

from Api.Middleware.Transactions.ledger_models import (
    TransactionLedger
)

from Api.Middleware.Transactions.models import (
    Transaction
)

from datetime import datetime



# =====================================================
# Get Account Statement
# =====================================================

def get_account_statement(
        account_id,
        start_date=None,
        end_date=None
):


    account = Account.query.filter_by(
        account_id=account_id
    ).first()



    if not account:

        return None, "Account not found"



    query = (
        db.session.query(
            TransactionLedger,
            Transaction
        )
        .join(
            Transaction,
            Transaction.transaction_id ==
            TransactionLedger.transaction_id
        )
        .filter(
            TransactionLedger.account_id == account_id
        )
    )



    # Date filtering

    if start_date:

        query = query.filter(
            Transaction.transaction_date >= start_date
        )



    if end_date:

        query = query.filter(
            Transaction.transaction_date <= end_date
        )



    results = query.order_by(
        Transaction.transaction_date.asc()
    ).all()



    statement = []



    for ledger, transaction in results:


        statement.append({

            "transaction_id":
                transaction.transaction_id,


            "reference":
                transaction.transaction_reference,


            "date":
                transaction.transaction_date,


            "description":
                transaction.narration,


            "type":
                ledger.entry_type,


            "debit":
                float(
                    ledger.debit_amount
                ),


            "credit":
                float(
                    ledger.credit_amount
                ),


            "balance_before":
                float(
                    ledger.balance_before
                ),


            "balance_after":
                float(
                    ledger.balance_after
                )

        })



    return {

        "account": {

            "account_id":
                account.account_id,


            "account_number":
                account.account_number,


            "account_name":
                account.account_name

        },


        "statement": statement

    }, None