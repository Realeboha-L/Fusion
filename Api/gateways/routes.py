from flask import Blueprint
from Api.Middleware.database import db


gateway_routes = Blueprint(
    "gateway_routes",
    __name__
)


@gateway_routes.route("/")
def home():

    return {
        "application": "Fusion Bank API Gateway",
        "status": "running"
    }



@gateway_routes.route("/database-test")
def database_test():

    try:

        result = db.session.execute(
            db.text("SELECT DATABASE();")
        )

        database_name = result.fetchone()[0]

        return {
            "database": database_name,
            "status": "connected"
        }


    except Exception as e:

        return {
            "status": "failed",
            "error": str(e)
        }