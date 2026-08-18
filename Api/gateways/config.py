import os
from dotenv import load_dotenv

load_dotenv()


class Config:

    MYSQL_HOST = os.getenv("MYSQL_HOST")
    MYSQL_USER = os.getenv("MYSQL_USER")
    MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
    MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")
    JWT_SECRET_KEY = "fusion-bank-secret-key-change-this"


    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://"
        f"{MYSQL_USER}:"
        f"{MYSQL_PASSWORD}@"
        f"{MYSQL_HOST}/"
        f"{MYSQL_DATABASE}"
    )


    SQLALCHEMY_TRACK_MODIFICATIONS = False