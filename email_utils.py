from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from pydantic import EmailStr
import random
import string
from config import settings

# --- CONFIGURATION ---
SUPPRESS_SEND = False

conf = ConnectionConfig(
    MAIL_USERNAME=getattr(settings, "MAIL_USERNAME", "mohib.pieces23febuary@gmail.com"),
    MAIL_PASSWORD=getattr(settings, "MAIL_PASSWORD", "xxxx xxxx xxxx xxxx"),
    MAIL_FROM=getattr(settings, "MAIL_FROM", "mohib.pieces23febuary@gmail.com"),
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))

async def send_otp_email(email: EmailStr, otp: str, subject="PROVEXA 2FA Verification"):
    if SUPPRESS_SEND:
        print(f"\n{'='*40}")
        print(f" [MOCK EMAIL] To: {email}")
        print(f" [MOCK EMAIL] Subject: {subject}")
        print(f" [MOCK EMAIL] CODE: {otp}")
        print(f"{'='*40}\n")
        return

    html_body = f"""
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e0e7ff; padding-bottom: 10px;">PROVEXA Authentication</h2>
        <p style="font-size: 16px; line-height: 1.6;">Your 2FA verification code is:</p>
        <div style="text-align: center; margin: 20px 0; padding: 15px; background-color: #f3f4f6; border-radius: 6px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1e1b4b;">
            {otp}
        </div>
        <p style="font-size: 14px; color: #6b7280;">This code expires in 5 minutes. If you did not request this, please ignore this email.</p>
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #94a3b8; text-align: center;">
            PROVEXA Candidate Intelligence Platform.
        </div>
    </div>
    """

    message = MessageSchema(
        subject=subject,
        recipients=[email],
        body=html_body,
        subtype=MessageType.html
    )

    try:
        fm = FastMail(conf)
        await fm.send_message(message)
        print(f"[Email] Real 2FA OTP sent to {email} via SMTP ({conf.MAIL_USERNAME}).")
    except Exception as e:
        print(f"\n{'='*50}")
        print(f" [2FA EMAIL OTP NOTICE] SMTP Error ({e})")
        print(f" [2FA EMAIL OTP NOTICE] To: {email}")
        print(f" [2FA EMAIL OTP CODE]: {otp}")
        print(f"{'='*50}\n")

# --- PROFESSIONAL SYSTEM ALERTS ---
async def send_alert_email(email: EmailStr, subject: str, body_content: str):
    if SUPPRESS_SEND:
        print(f"\n{'='*40}")
        print(f" [MOCK ALERT] To: {email}")
        print(f" [MOCK ALERT] Subject: {subject}")
        print(f" [MOCK ALERT] Body: {body_content}")
        print(f"{'='*40}\n")
        return

    html_body = f"""
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e0e7ff; padding-bottom: 10px;">PROVEXA Notification</h2>
        <p style="font-size: 16px; line-height: 1.6;">{body_content}</p>
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #94a3b8; text-align: center;">
            This is an automated message from the PROVEXA platform. Please do not reply directly to this email.
        </div>
    </div>
    """

    message = MessageSchema(
        subject=subject,
        recipients=[email],
        body=html_body,
        subtype=MessageType.html
    )

    try:
        fm = FastMail(conf)
        await fm.send_message(message)
    except Exception as e:
        print(f"[Alert Email Notice] SMTP Error ({e}) - Alert logged locally for {email}: {subject}")

