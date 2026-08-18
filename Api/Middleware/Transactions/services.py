from Api.Middleware.database import db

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

from Api.Middleware.Transactions.schemas import (
    validate_transfer
)
from Api.Middleware.mpesa.mpesa_service import (
    MpesaService
)

from Api.Middleware.mpesa.models import (
    MobileMoneyWallet,
    WalletTransaction,
    WalletTransactionStatus
)


from datetime import datetime

from decimal import Decimal

import uuid
import json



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
# Create Ledger Entry
# =====================================================

def create_ledger_entry(
        transaction_id,
        account_id,
        entry_type,
        amount,
        balance_before,
        balance_after
):


    ledger = TransactionLedger(

        transaction_id=transaction_id,

        account_id=account_id,

        entry_type=entry_type,


        debit_amount=
            amount if entry_type == "DEBIT"
            else 0,


        credit_amount=
            amount if entry_type == "CREDIT"
            else 0,


        balance_before=balance_before,

        balance_after=balance_after

    )


    db.session.add(ledger)





# =====================================================
# Deposit Money
# =====================================================

def deposit_money(data):


    account = Account.query.filter_by(
        account_id=data["account_id"]
    ).first()



    if not account:

        return None, "Account not found"



    balance = AccountBalance.query.filter_by(
        account_id=account.account_id
    ).first()



    if not balance:

        return None, "Account balance missing"



    amount = Decimal(
        str(data["amount"])
    )



    try:


        balance_before = (
            balance.available_balance
        )


        balance.available_balance += amount

        balance.ledger_balance += amount



        transaction = Transaction(

            transaction_reference=
                generate_reference(),


            transaction_type_id=1,
            # DEPOSIT


            transaction_status_id=3,
            # COMPLETED


            transaction_channel_id=2,
            # MOBILE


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
                    "Cash deposit"
                ),


            transaction_date=datetime.utcnow(),


            completed_at=datetime.utcnow()

        )



        db.session.add(transaction)


        db.session.flush()



        # Ledger CREDIT

        create_ledger_entry(

            transaction.transaction_id,

            account.account_id,

            "CREDIT",

            amount,

            balance_before,

            balance.available_balance

        )



        db.session.commit()


        return transaction, None



    except Exception as e:


        db.session.rollback()


        return None, str(e)


# =====================================================
# M-Pesa Deposit
# =====================================================

def mpesa_deposit(data):


    # -------------------------------------------------
    # Validate required fields
    # -------------------------------------------------

    required_fields = [
        "account_id",
        "wallet_id",
        "amount"
    ]


    for field in required_fields:

        if field not in data:

            return None, f"{field} is required"



    # -------------------------------------------------
    # Find account
    # -------------------------------------------------

    account = Account.query.filter_by(
        account_id=data["account_id"]
    ).first()


    if not account:

        return None, "Account not found"



    # -------------------------------------------------
    # Find wallet
    # -------------------------------------------------

    wallet = MobileMoneyWallet.query.filter_by(
        wallet_id=data["wallet_id"]
    ).first()


    if not wallet:

        return None, "Wallet not found"



    # -------------------------------------------------
    # Make sure wallet belongs to customer
    # -------------------------------------------------

    if (
        "customer_id" in data
        and wallet.customer_id != data["customer_id"]
    ):

        return None, "Wallet does not belong to customer"



    # -------------------------------------------------
    # Wallet must be active
    # -------------------------------------------------

    if not wallet.is_active:

        return None, "Wallet is not active"



    # -------------------------------------------------
    # Find account balance
    # -------------------------------------------------

    balance = AccountBalance.query.filter_by(
        account_id=account.account_id
    ).first()


    if not balance:

        return None, "Account balance missing"



    # -------------------------------------------------
    # Validate amount
    # -------------------------------------------------

    try:

        amount = Decimal(
            str(data["amount"])
        )

    except (TypeError, ValueError):

        return None, "Invalid amount"



    if amount <= 0:

        return None, "Amount must be greater than zero"



    # -------------------------------------------------
    # Generate Fusion transaction reference
    # -------------------------------------------------

    transaction_reference = generate_reference()



    # -------------------------------------------------
    # Call M-Pesa C2B
    # -------------------------------------------------

    try:

        mpesa_result = MpesaService.c2b_payment(

            amount=amount,

            phone_number=wallet.phone_number,

            reference=transaction_reference

        )


    except Exception as e:

        return None, str(e)



    # -------------------------------------------------
    # Validate M-Pesa response
    # -------------------------------------------------

    if not mpesa_result:

        return None, "Empty M-Pesa response"



    mpesa_data = mpesa_result.get(
        "data",
        {}
    )


    response_code = mpesa_data.get(
        "output_ResponseCode"
    )


    if response_code != "INS-0":

        return None, (
            mpesa_data.get(
                "output_ResponseDesc",
                "M-Pesa payment failed"
            )
        )



    # -------------------------------------------------
    # Extract M-Pesa references
    # -------------------------------------------------

    provider_reference = mpesa_data.get(
        "output_TransactionID"
    )


    provider_request_id = mpesa_data.get(
        "output_ThirdPartyConversationID"
    )



    # -------------------------------------------------
    # Find COMPLETED wallet status
    # -------------------------------------------------

    wallet_status = WalletTransactionStatus.query.filter_by(
        status_code="SUCCESS"
    ).first()


    if not wallet_status:

        return None, (
            "Wallet transaction status "
            "SUCCESS not configured"
        )



    # -------------------------------------------------
    # Update Fusion balances
    # -------------------------------------------------

    try:

        balance_before = (
            balance.available_balance
        )


        balance.available_balance += amount

        balance.ledger_balance += amount



        # -------------------------------------------------
        # Create Fusion transaction
        # -------------------------------------------------

        transaction = Transaction(

            transaction_reference=
                transaction_reference,

            transaction_type_id=1,
            # DEPOSIT

            transaction_status_id=3,
            # COMPLETED

            transaction_channel_id=2,
            # MOBILE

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



        # -------------------------------------------------
        # Ledger CREDIT
        # -------------------------------------------------

        create_ledger_entry(

            transaction.transaction_id,

            account.account_id,

            "CREDIT",

            amount,

            balance_before,

            balance.available_balance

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
                provider_reference,

            provider_request_id=
                provider_request_id,

            provider_response=
                json.dumps(
                    mpesa_data
                )

        )


        db.session.add(
            wallet_transaction
        )



        # -------------------------------------------------
        # Commit
        # -------------------------------------------------

        db.session.commit()


        return transaction, None



    except Exception as e:

        db.session.rollback()

        return None, str(e)





# =====================================================
# Withdraw Money
# =====================================================

def withdraw_money(data):


    account = Account.query.filter_by(
        account_id=data["account_id"]
    ).first()



    if not account:

        return None, "Account not found"



    balance = AccountBalance.query.filter_by(
        account_id=account.account_id
    ).first()



    if not balance:

        return None, "Balance missing"



    amount = Decimal(
        str(data["amount"])
    )



    if balance.available_balance < amount:

        return None, "Insufficient funds"



    try:


        balance_before = (
            balance.available_balance
        )


        balance.available_balance -= amount

        balance.ledger_balance -= amount



        transaction = Transaction(

            transaction_reference=
                generate_reference(),


            transaction_type_id=2,
            # WITHDRAWAL


            transaction_status_id=3,


            transaction_channel_id=2,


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
                    "Cash withdrawal"
                ),


            transaction_date=datetime.utcnow(),


            completed_at=datetime.utcnow()

        )



        db.session.add(transaction)


        db.session.flush()



        # Ledger DEBIT

        create_ledger_entry(

            transaction.transaction_id,

            account.account_id,

            "DEBIT",

            amount,

            balance_before,

            balance.available_balance

        )



        db.session.commit()



        return transaction, None



    except Exception as e:


        db.session.rollback()


        return None, str(e)






# =====================================================
# Internal Transfer
# =====================================================

def transfer_money(data):


    valid, error = validate_transfer(data)



    if not valid:

        return None, error




    source_account = Account.query.filter_by(
        account_id=data["source_account_id"]
    ).first()



    destination_account = Account.query.filter_by(
        account_id=data["destination_account_id"]
    ).first()



    if not source_account:

        return None, "Source account not found"



    if not destination_account:

        return None, "Destination account not found"




    source_balance = AccountBalance.query.filter_by(
        account_id=source_account.account_id
    ).first()



    destination_balance = AccountBalance.query.filter_by(
        account_id=destination_account.account_id
    ).first()



    if not source_balance:

        return None, "Source balance missing"



    if not destination_balance:

        return None, "Destination balance missing"




    amount = Decimal(
        str(data["amount"])
    )



    if source_balance.available_balance < amount:

        return None, "Insufficient funds"



    try:


        source_before = (
            source_balance.available_balance
        )


        destination_before = (
            destination_balance.available_balance
        )



        source_balance.available_balance -= amount

        source_balance.ledger_balance -= amount



        destination_balance.available_balance += amount

        destination_balance.ledger_balance += amount




        transaction = Transaction(

            transaction_reference=
                generate_reference(),


            transaction_type_id=3,
            # TRANSFER


            transaction_status_id=3,


            transaction_channel_id=2,


            priority_id=2,


            source_account_id=
                source_account.account_id,


            destination_account_id=
                destination_account.account_id,


            currency_id=
                source_account.currency_id,


            amount=amount,


            fee_amount=0,


            tax_amount=0,


            exchange_rate=1,


            source_balance_before=
                source_before,


            source_balance_after=
                source_balance.available_balance,


            destination_balance_before=
                destination_before,


            destination_balance_after=
                destination_balance.available_balance,


            narration=
                data.get(
                    "narration",
                    "Internal transfer"
                ),


            transaction_date=datetime.utcnow(),


            completed_at=datetime.utcnow()

        )



        db.session.add(transaction)


        db.session.flush()




        # Debit source

        create_ledger_entry(

            transaction.transaction_id,

            source_account.account_id,

            "DEBIT",

            amount,

            source_before,

            source_balance.available_balance

        )




        # Credit destination

        create_ledger_entry(

            transaction.transaction_id,

            destination_account.account_id,

            "CREDIT",

            amount,

            destination_before,

            destination_balance.available_balance

        )



        db.session.commit()



        return transaction, None




    except Exception as e:


        db.session.rollback()


        return None, str(e)