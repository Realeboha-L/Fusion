import os

from dotenv import load_dotenv


load_dotenv()



# =====================================
# M-Pesa Configuration
# =====================================


MPESA_API_KEY = os.getenv(
    "MPESA_API_KEY"
).strip()


MPESA_PUBLIC_KEY = os.getenv(
    "MPESA_PUBLIC_KEY"
).strip()



# Environment

MPESA_ENVIRONMENT = "sandbox"



# Base URL

MPESA_BASE_URL = (
    "https://openapi.m-pesa.com"
)



MPESA_COUNTRY_CONTEXT = (
    "vodacomLES"
)



# Session Endpoint

MPESA_SESSION_ENDPOINT = (
    "https://openapi.m-pesa.com/"
    "sandbox/ipg/v2/vodacomLES/getSession/"
)