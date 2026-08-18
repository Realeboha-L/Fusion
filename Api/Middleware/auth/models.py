from Api.Middleware.database import db



class User(db.Model):

    __tablename__ = "users"


    user_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    username = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )


    email = db.Column(
        db.String(120),
        unique=True,
        nullable=False
    )


    phone = db.Column(
        db.String(20),
        unique=True,
        nullable=False
    )


    password_hash = db.Column(
        db.String(255),
        nullable=False
    )


    account_status = db.Column(
        db.Enum(
            "PENDING",
            "ACTIVE",
            "LOCKED",
            "DISABLED"
        ),
        default="PENDING"
    )



class Customer(db.Model):

    __tablename__ = "customers"


    customer_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    user_id = db.Column(
        db.BigInteger,
        db.ForeignKey("users.user_id"),
        nullable=False
    )


    customer_number = db.Column(
        db.String(25),
        unique=True,
        nullable=False
    )


    customer_type = db.Column(
        db.Enum(
            "INDIVIDUAL",
            "BUSINESS"
        ),
        default="INDIVIDUAL"
    )


    status = db.Column(
        db.Enum(
            "PENDING",
            "ACTIVE",
            "SUSPENDED",
            "CLOSED"
        ),
        default="PENDING"
    )



class CustomerProfile(db.Model):

    __tablename__ = "customer_profiles"


    profile_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    customer_id = db.Column(
        db.BigInteger,
        db.ForeignKey("customers.customer_id"),
        nullable=False
    )


    first_name = db.Column(
        db.String(60)
    )


    last_name = db.Column(
        db.String(60)
    )



class Role(db.Model):

    __tablename__ = "roles"


    role_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    role_name = db.Column(
        db.String(50)
    )



class UserRole(db.Model):

    __tablename__ = "user_roles"


    user_id = db.Column(
        db.BigInteger,
        primary_key=True
    )


    role_id = db.Column(
        db.BigInteger,
        primary_key=True
    )