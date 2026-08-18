from flask import Flask
from flask_cors import CORS

from Api.gateways.config import Config
from Api.Middleware.database import db
from Api.gateways.routes import gateway_routes
from Api.Middleware.auth.routes import auth_routes
from Api.Middleware.accounts.routes import account_routes
from Api.Middleware.Transactions.routes import transaction_bp
from Api.Middleware.mpesa.routes import mpesa_bp

from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt



def create_app():

    app = Flask(__name__)


    app.config.from_object(Config)


    CORS(app)


    db.init_app(app)


    bcrypt = Bcrypt()
    jwt = JWTManager()


    bcrypt.init_app(app)
    jwt.init_app(app)


    # Gateway routes
    app.register_blueprint(
        gateway_routes,
        url_prefix="/api"
    )


    # Authentication routes
    app.register_blueprint(
        auth_routes,
        url_prefix="/api/auth"
    )
    
    app.register_blueprint(
        account_routes,
        url_prefix="/api/accounts"
    )
    app.register_blueprint(
        transaction_bp,
        url_prefix="/api/transactions"
    )
    
    #mpesa route
    app.register_blueprint(
    mpesa_bp,
    url_prefix="/mpesa"
    )
    print(app.url_map)




    return app



if __name__ == "__main__":

    app = create_app()

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )