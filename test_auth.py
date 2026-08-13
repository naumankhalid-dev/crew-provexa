import asyncio
import sys

if sys.platform == "win32":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")

from database import init_db, AsyncSessionLocal, User
from auth_service import signup_user, login_user, verify_2fa_otp
from sqlalchemy.future import select


async def test_auth_and_2fa():
    print("=" * 65)
    print("  TESTING NEONDB AUTHENTICATION & 2FA EMAIL OTP VERIFICATION")
    print("=" * 65)

    # 1. Initialize DB
    print("\n--- [1/4] Initializing Database Schema ---")
    await init_db()

    async with AsyncSessionLocal() as db:
        test_email = "suzumelilly_test@example.com"
        test_name = "Suzume Lilly Test"
        test_password = "SecurePassword123!"

        # Clean old test record if exists
        result = await db.execute(select(User).where(User.email == test_email))
        old_user = result.scalars().first()
        if old_user:
            await db.delete(old_user)
            await db.commit()

        # 2. Signup User & 2FA OTP generation
        print("\n--- [2/4] Testing User Signup & 2FA OTP Code Generation ---")
        signup_res = await signup_user(db, test_name, test_email, test_password)
        print(f"✓ Signup Status: {signup_res['status']}")
        print(f"✓ Step: {signup_res['step']}")

        # Fetch created user to inspect OTP
        result = await db.execute(select(User).where(User.email == test_email))
        user = result.scalars().first()
        otp = user.otp_code
        print(f"✓ Generated 2FA OTP Code: {otp}")
        print(f"✓ OTP Expires At: {user.otp_expires_at}")

        # 3. Verify 2FA OTP Code
        print("\n--- [3/4] Testing 2FA OTP Verification ---")
        verify_res = await verify_2fa_otp(db, test_email, otp)
        print(f"✓ Verification Status: {verify_res['status']}")
        print(f"✓ Issued JWT Token: {verify_res['access_token'][:35]}...")
        print(f"✓ Verified User Name: {verify_res['user']['name']}")

        # 4. Login User & 2FA Flow
        print("\n--- [4/4] Testing User Login & New 2FA OTP Code ---")
        login_res = await login_user(db, test_email, test_password)
        print(f"✓ Login Status: {login_res['status']}")
        print(f"✓ Login Step: {login_res['step']}")

        # Cleanup
        result = await db.execute(select(User).where(User.email == test_email))
        new_user = result.scalars().first()
        await db.delete(new_user)
        await db.commit()

    print("\n" + "=" * 65)
    print("  ALL AUTH & 2FA TESTS COMPLETED SUCCESSFULLY!")
    print("=" * 65)


if __name__ == "__main__":
    asyncio.run(test_auth_and_2fa())
