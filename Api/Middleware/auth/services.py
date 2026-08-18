from .models import (
    User,
    Customer,
    CustomerProfile,
    Role,
    UserRole
)

from .utils import (
    hash_password,
    check_password
)

from Api.Middleware.database import db

from Api.Middleware.accounts.models import Account

import uuid


# =====================================================
# Customer Number
# =====================================================

def generate_customer_number():

    return "CUS" + str(
        uuid.uuid4()
    ).replace("-", "")[:10]


# =====================================================
# Register User
# =====================================================

def register_user(data):

    existing_user = User.query.filter_by(
        email=data["email"]
    ).first()

    if existing_user:
        return None

    # -----------------------------
    # Create User
    # -----------------------------

    user = User(

        username=data["username"],

        email=data["email"],

        phone=data["phone"],

        password_hash=hash_password(
            data["password"]
        )

    )

    db.session.add(user)

    db.session.flush()

    # -----------------------------
    # Create Customer
    # -----------------------------

    customer = Customer(

        user_id=user.user_id,

        customer_number=
        generate_customer_number()

    )

    db.session.add(customer)

    db.session.flush()

    # -----------------------------
    # Create Customer Profile
    # -----------------------------

    profile = CustomerProfile(

        customer_id=customer.customer_id,

        first_name=data.get(
            "first_name"
        ),

        last_name=data.get(
            "last_name"
        )

    )

    db.session.add(profile)

    # -----------------------------
    # Assign CUSTOMER role
    # -----------------------------

    customer_role = Role.query.filter_by(
        role_name="CUSTOMER"
    ).first()

    if not customer_role:

        db.session.rollback()

        return None

    user_role = UserRole(

        user_id=user.user_id,

        role_id=customer_role.role_id

    )

    db.session.add(user_role)

    db.session.commit()

    return user


# =====================================================
# Login User
# =====================================================

def login_user(email, password):

    # -----------------------------
    # Find User
    # -----------------------------

    user = User.query.filter_by(
        email=email
    ).first()

    if not user:

        return None

    # -----------------------------
    # Check Password
    # -----------------------------

    if not check_password(
        password,
        user.password_hash
    ):

        return None

    # -----------------------------
    # Find Role
    # -----------------------------

    role = (
        db.session.query(Role)

        .join(
            UserRole,
            Role.role_id ==
            UserRole.role_id
        )

        .filter(
            UserRole.user_id ==
            user.user_id
        )

        .first()
    )

    if not role:

        return None

    # -----------------------------
    # Find Customer
    # -----------------------------

    customer = Customer.query.filter_by(
        user_id=user.user_id
    ).first()

    # -----------------------------
    # Find Customer Account
    # -----------------------------

    account = None

    if customer:

        account = Account.query.filter_by(
            customer_id=customer.customer_id
        ).filter(
            Account.status_id != None
        ).first()

    # -----------------------------
    # Return Login Information
    # -----------------------------

    return {

        "user": user,

        "role":
        role.role_name,

        "customer":
        customer,

        "account":
        account

    }