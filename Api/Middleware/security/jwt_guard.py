from flask_jwt_extended import (
    verify_jwt_in_request,
    get_jwt_identity,
    get_jwt
)


def current_user():

    verify_jwt_in_request()

    return {
        "user_id": int(get_jwt_identity()),
        "role": get_jwt()["role"]
    }