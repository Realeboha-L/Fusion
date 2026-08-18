from flask import Blueprint, request

from .services import (
    register_user,
    login_user
)

from flask_jwt_extended import (
    create_access_token,
    jwt_required
)

from Api.Middleware.security.roles import roles_required


auth_routes = Blueprint(
    "auth_routes",
    __name__
)


# =====================================================
# Register
# =====================================================

@auth_routes.route(
    "/register",
    methods=["POST"]
)
def register():

    data = request.get_json()

    if not data:

        return {
            "message":
            "Request body is required"
        }, 400


    # ---------------------------------------------
    # Check required fields
    # ---------------------------------------------

    required_fields = [
        "username",
        "email",
        "password",
        "phone"
    ]

    missing_fields = [
        field
        for field in required_fields
        if not data.get(field)
    ]


    if missing_fields:

        return {

            "message":
            "Missing required fields",

            "fields":
            missing_fields

        }, 400


    # ---------------------------------------------
    # Register user
    # ---------------------------------------------

    user = register_user(data)


    if not user:

        return {

            "message":
            "User already exists or registration failed"

        }, 400


    return {

        "message":
        "User created successfully",

        "user_id":
        user.user_id

    }, 201


# =====================================================
# Login
# =====================================================

@auth_routes.route(
    "/login",
    methods=["POST"]
)
def login():

    data = request.get_json()


    if not data:

        return {

            "message":
            "Request body is required"

        }, 400


    # ---------------------------------------------
    # Check login fields
    # ---------------------------------------------

    email = data.get(
        "email"
    )

    password = data.get(
        "password"
    )


    if not email or not password:

        return {

            "message":
            "Email and password are required"

        }, 400


    # ---------------------------------------------
    # Authenticate user
    # ---------------------------------------------

    result = login_user(
        email,
        password
    )


    if not result:

        return {

            "message":
            "Invalid credentials"

        }, 401


    # ---------------------------------------------
    # Create JWT
    # ---------------------------------------------

    token = create_access_token(

        identity=
        str(
            result["user"].user_id
        ),

        additional_claims={

            "role":
            result["role"]

        }

    )


    # ---------------------------------------------
    # Get customer
    # ---------------------------------------------

    customer = result.get(
        "customer"
    )


    # ---------------------------------------------
    # Get account
    # ---------------------------------------------

    account = result.get(
        "account"
    )


    # ---------------------------------------------
    # Customer ID
    # ---------------------------------------------

    customer_id = None


    if customer:

        customer_id = (
            customer.customer_id
        )


    # ---------------------------------------------
    # Account ID
    # ---------------------------------------------

    account_id = None


    if account:

        account_id = (
            account.account_id
        )


    # ---------------------------------------------
    # User information
    # ---------------------------------------------

    user_data = {

        "user_id":
        result["user"].user_id,

        "username":
        result["user"].username,

        "role":
        result["role"],

        "customer_id":
        customer_id,

        "account_id":
        account_id

    }


    # ---------------------------------------------
    # Login response
    # ---------------------------------------------

    return {

        "message":
        "Login successful",

        "access_token":
        token,

        "user":
        user_data

    }, 200


# =====================================================
# Current User
# =====================================================

@auth_routes.route(
    "/me",
    methods=["GET"]
)
@jwt_required()
def me():

    from Api.Middleware.security.jwt_guard import current_user


    return {

        "user":
        current_user()

    }, 200


# =====================================================
# Admin
# =====================================================

@auth_routes.route(
    "/admin",
    methods=["GET"]
)
@roles_required("ADMIN")
def admin():

    return {

        "message":
        "Welcome Admin"

    }, 200


# =====================================================
# Customer
# =====================================================

@auth_routes.route(
    "/customer",
    methods=["GET"]
)
@roles_required("CUSTOMER")
def customer():

    return {

        "message":
        "Welcome Customer"

    }, 200