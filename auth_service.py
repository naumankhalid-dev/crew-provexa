import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from database import User
from email_utils import generate_otp, send_otp_email
from config import settings

JWT_SECRET = getattr(settings, "JWT_SECRET", "provexa_secure_jwt_secret_key_2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        return payload
    except Exception:
        return None


async def signup_user(db: AsyncSession, name: str, email: str, password: str) -> Dict:
    """Register user, generate 2FA OTP code, and send verification email."""
    email_clean = email.strip().lower()
    
    # Check if user exists
    result = await db.execute(select(User).where(User.email == email_clean))
    existing_user = result.scalars().first()

    otp = generate_otp(6)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

    if existing_user:
        if existing_user.is_verified:
            raise ValueError("An account with this email already exists. Please log in.")
        # Update pending user password & OTP
        existing_user.name = name.strip()
        existing_user.hashed_password = hash_password(password)
        existing_user.otp_code = otp
        existing_user.otp_expires_at = expires_at.replace(tzinfo=None)
        await db.commit()
        await db.refresh(existing_user)
        user_record = existing_user
    else:
        # Create new user
        hashed = hash_password(password)
        user_record = User(
            name=name.strip(),
            email=email_clean,
            hashed_password=hashed,
            is_verified=False,
            otp_code=otp,
            otp_expires_at=expires_at.replace(tzinfo=None)
        )
        db.add(user_record)
        await db.commit()
        await db.refresh(user_record)

    # Send 2FA OTP email
    await send_otp_email(email=email_clean, otp=otp, subject="PROVEXA Account Verification (2FA)")

    return {
        "status": "success",
        "step": "2fa",
        "email": email_clean,
        "message": "Verification code sent to your email."
    }


async def login_user(db: AsyncSession, email: str, password: str) -> Dict:
    """Validate credentials, generate 2FA OTP code, and send email."""
    email_clean = email.strip().lower()

    result = await db.execute(select(User).where(User.email == email_clean))
    user = result.scalars().first()

    if not user or not verify_password(password, user.hashed_password):
        raise ValueError("Invalid email or password.")

    # Generate 6-digit 2FA code
    otp = generate_otp(6)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

    user.otp_code = otp
    user.otp_expires_at = expires_at.replace(tzinfo=None)
    await db.commit()

    # Send 2FA OTP email
    await send_otp_email(email=email_clean, otp=otp, subject="PROVEXA 2FA Verification Code")

    return {
        "status": "success",
        "step": "2fa",
        "email": email_clean,
        "name": user.name,
        "message": "2FA OTP verification code sent to your email."
    }


async def verify_2fa_otp(db: AsyncSession, email: str, otp_code: str) -> Dict:
    """Verify 2FA OTP code and return access token."""
    email_clean = email.strip().lower()
    otp_clean = otp_code.strip()

    result = await db.execute(select(User).where(User.email == email_clean))
    user = result.scalars().first()

    if not user:
        raise ValueError("User not found.")

    if not user.otp_code or user.otp_code != otp_clean:
        raise ValueError("Invalid 2FA verification code.")

    if user.otp_expires_at:
        now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
        if user.otp_expires_at < now_utc:
            raise ValueError("Verification code has expired. Please request a new code.")

    # Mark user verified and clear OTP
    user.is_verified = True
    user.otp_code = None
    user.otp_expires_at = None
    await db.commit()

    # Generate access token
    access_token = create_access_token({"sub": user.id, "email": user.email, "name": user.name})

    return {
        "status": "success",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


async def resend_2fa_otp(db: AsyncSession, email: str) -> Dict:
    """Resend fresh 2FA OTP email."""
    email_clean = email.strip().lower()

    result = await db.execute(select(User).where(User.email == email_clean))
    user = result.scalars().first()

    if not user:
        raise ValueError("User not found.")

    otp = generate_otp(6)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

    user.otp_code = otp
    user.otp_expires_at = expires_at.replace(tzinfo=None)
    await db.commit()

    await send_otp_email(email=email_clean, otp=otp, subject="PROVEXA New 2FA Verification Code")

    return {
        "status": "success",
        "email": email_clean,
        "message": "Fresh 2FA code sent to your email."
    }
