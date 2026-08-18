from Api.Middleware.database import db

from Api.Middleware.accounts.models import (
    Account,
    AccountBalance,
    AccountType,
    AccountStatus
)

from Api.Middleware.Transactions.models import Transaction

from datetime import date, datetime

import random



# =====================================================
# Generate Account Number
# =====================================================

def generate_account_number():

    while True:

        number = "10" + str(
            random.randint(
                100000000,
                999999999
            )
        )

        existing = Account.query.filter_by(
            account_number=number
        ).first()

        if not existing:

            return number



# =====================================================
# Get Active Status
# =====================================================

def get_active_status():

    return AccountStatus.query.filter_by(
        status_name="ACTIVE"
    ).first()



# =====================================================
# Open Account
# =====================================================

def open_account(
        customer_id,
        account_type_id,
        currency_id,
        branch_id=None,
        account_name=None
):

    account_type = AccountType.query.filter_by(
        account_type_id=account_type_id,
        is_active=True
    ).first()


    if not account_type:

        raise Exception(
            "Invalid account type"
        )


    status = get_active_status()


    if not status:

        raise Exception(
            "ACTIVE status not found"
        )


    account = Account(

        customer_id=customer_id,

        account_type_id=account_type_id,

        branch_id=branch_id,

        currency_id=currency_id,

        account_number=generate_account_number(),

        account_name=account_name,

        status_id=status.status_id,

        opening_date=date.today()

    )


    db.session.add(account)

    db.session.flush()



    balance = AccountBalance(

        account_id=account.account_id,

        ledger_balance=0.00,

        available_balance=0.00

    )


    db.session.add(balance)


    db.session.commit()


    return account
# =====================================================
# Get Customer Accounts
# =====================================================

def get_customer_accounts(customer_id):

    accounts = Account.query.filter_by(
        customer_id=customer_id
    ).all()

    return accounts



# =====================================================
# Get Single Account
# =====================================================

def get_account(account_id):

    return Account.query.filter_by(
        account_id=account_id
    ).first()



# =====================================================
# Freeze Account
# =====================================================

def freeze_account(account_id):

    account = get_account(account_id)


    if not account:

        raise Exception(
            "Account not found"
        )


    frozen_status = AccountStatus.query.filter_by(
        status_name="FROZEN"
    ).first()


    if not frozen_status:

        raise Exception(
            "FROZEN status not found"
        )


    account.status_id = frozen_status.status_id


    db.session.commit()


    return account



# =====================================================
# Close Account
# =====================================================

def close_account(account_id):

    account = get_account(account_id)


    if not account:

        raise Exception(
            "Account not found"
        )


    closed_status = AccountStatus.query.filter_by(
        status_name="CLOSED"
    ).first()


    if not closed_status:

        raise Exception(
            "CLOSED status not found"
        )


    account.status_id = closed_status.status_id


    account.closing_date = date.today()


    db.session.commit()


    return account
# =====================================================
# Account Summary
# =====================================================

def get_account_summary(account_id):

    account = Account.query.filter_by(
        account_id=account_id
    ).first()


    if not account:

        return None



    balance = account.balance


    return {

        "account_id": account.account_id,

        "account_number": account.account_number,

        "account_name": account.account_name,

        "customer_id": account.customer_id,

        "account_type": account.account_type.type_name,

        "status": account.status.status_name,

        "currency_id": account.currency_id,

        "opening_date": str(account.opening_date),

        "balance": {

            "ledger_balance": float(
                balance.ledger_balance
            ),

            "available_balance": float(
                balance.available_balance
            )

        }

    }



# =====================================================
# Transaction History
# =====================================================

def get_transaction_history(account_id):


    transactions = Transaction.query.filter(

        (
            Transaction.source_account_id == account_id
        )
        |
        (
            Transaction.destination_account_id == account_id
        )

    ).order_by(

        Transaction.transaction_date.desc()

    ).all()



    history = []


    for transaction in transactions:


        if transaction.source_account_id == account_id:

            transaction_type = "DEBIT"

        else:

            transaction_type = "CREDIT"



        history.append({

            "transaction_id":
                transaction.transaction_id,


            "reference":
                transaction.transaction_reference,


            "type":
                transaction_type,


            "amount":
                float(transaction.amount),


            "fee":
                float(transaction.fee_amount),


            "narration":
                transaction.narration,


            "status":
                transaction.transaction_status_id,


            "date":
                str(transaction.transaction_date)

        })


    return history




# =====================================================
# Recent Transactions
# =====================================================

def get_recent_transactions(account_id):


    transactions = Transaction.query.filter(

        (
            Transaction.source_account_id == account_id
        )
        |
        (
            Transaction.destination_account_id == account_id
        )

    ).order_by(

        Transaction.transaction_date.desc()

    ).limit(10).all()



    recent = []


    for transaction in transactions:


        recent.append({

            "transaction_id":
                transaction.transaction_id,


            "reference":
                transaction.transaction_reference,


            "amount":
                float(transaction.amount),


            "narration":
                transaction.narration,


            "date":
                str(transaction.transaction_date)

        })


    return recent
# =====================================================
# Account Statement
# =====================================================

def get_account_statement(account_id):


    account = Account.query.filter_by(
        account_id=account_id
    ).first()



    if not account:

        raise Exception(
            "Account not found"
        )



    transactions = Transaction.query.filter(

        (
            Transaction.source_account_id == account_id
        )
        |
        (
            Transaction.destination_account_id == account_id
        )

    ).order_by(

        Transaction.transaction_date.asc()

    ).all()



    statement = []


    running_balance = 0



    for transaction in transactions:


        if transaction.source_account_id == account_id:

            transaction_type = "DEBIT"

            running_balance -= float(
                transaction.amount
            )


        else:

            transaction_type = "CREDIT"

            running_balance += float(
                transaction.amount
            )



        statement.append({

            "transaction_id":
                transaction.transaction_id,


            "transaction_reference":
                transaction.transaction_reference,


            "transaction_type":
                transaction_type,


            "amount":
                float(transaction.amount),


            "fee_amount":
                float(transaction.fee_amount),


            "balance_after":
                running_balance,


            "narration":
                transaction.narration,


            "transaction_date":
                str(transaction.transaction_date),


            "status_id":
                transaction.transaction_status_id

        })


    return statement