from flask import Blueprint, request, jsonify

from flask_jwt_extended import (
    jwt_required,
    get_jwt
)

from Api.Middleware.Transactions.services import (
    deposit_money,
    withdraw_money,
    transfer_money
)


transaction_bp = Blueprint(
    "transaction_bp",
    __name__
)



# =====================================================
# Deposit Money
# =====================================================

@transaction_bp.route(
    "/deposit",
    methods=["POST"]
)
@jwt_required()
def deposit():


    try:

        data = request.get_json()



        transaction, error = deposit_money(
            data
        )


        if error:

            return jsonify({

                "message": error

            }), 400



        return jsonify({

            "message":
                "Deposit successful",


            "transaction": {

                "transaction_id":
                    transaction.transaction_id,


                "reference":
                    transaction.transaction_reference,


                "amount":
                    float(transaction.amount)

            }

        }), 201



    except Exception as e:


        return jsonify({

            "error": str(e)

        }), 400





# =====================================================
# Withdraw Money
# =====================================================

@transaction_bp.route(
    "/withdraw",
    methods=["POST"]
)
@jwt_required()
def withdraw():


    try:


        data = request.get_json()



        transaction, error = withdraw_money(
            data
        )



        if error:

            return jsonify({

                "message": error

            }), 400




        return jsonify({

            "message":
                "Withdrawal successful",


            "transaction": {

                "transaction_id":
                    transaction.transaction_id,


                "reference":
                    transaction.transaction_reference,


                "amount":
                    float(transaction.amount)

            }

        }), 201



    except Exception as e:


        return jsonify({

            "error": str(e)

        }), 400





# =====================================================
# Transfer Money
# =====================================================

@transaction_bp.route(
    "/transfer",
    methods=["POST"]
)
@jwt_required()
def transfer():


    try:


        data = request.get_json()



        transaction, error = transfer_money(
            data
        )



        if error:

            return jsonify({

                "message": error

            }), 400




        return jsonify({

            "message":
                "Transfer successful",


            "transaction": {

                "transaction_id":
                    transaction.transaction_id,


                "reference":
                    transaction.transaction_reference,


                "amount":
                    float(transaction.amount),


                "source_account":
                    transaction.source_account_id,


                "destination_account":
                    transaction.destination_account_id

            }

        }), 201



    except Exception as e:


        return jsonify({

            "error": str(e)

        }), 400