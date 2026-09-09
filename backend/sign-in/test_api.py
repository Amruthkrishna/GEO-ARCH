import asyncio
import sys
import uuid
import httpx
from main import app

async def run_tests():
    test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    test_password = "SecurePassword123!"

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        print(f"--- 1. Testing Registration for {test_email} ---")
        reg_response = await client.post("/api/register", json={"email": test_email, "password": test_password})
        print(f"Status Code: {reg_response.status_code}")
        print(f"Response: {reg_response.json()}")
        assert reg_response.status_code == 201
        assert reg_response.json()["message"] == "User registered successfully"

        print("\n--- 2. Testing Duplicate Registration ---")
        dup_response = await client.post("/api/register", json={"email": test_email, "password": test_password})
        print(f"Status Code: {dup_response.status_code}")
        print(f"Response: {dup_response.json()}")
        assert dup_response.status_code == 400
        assert dup_response.json()["detail"] == "Email already registered"

        print("\n--- 3. Testing Invalid Login ---")
        bad_login = await client.post("/api/login", data={"username": test_email, "password": "WrongPassword"})
        print(f"Status Code: {bad_login.status_code}")
        print(f"Response: {bad_login.json()}")
        assert bad_login.status_code == 401

        print("\n--- 4. Testing Successful Login ---")
        login_response = await client.post("/api/login", data={"username": test_email, "password": test_password})
        print(f"Status Code: {login_response.status_code}")
        token_data = login_response.json()
        print(f"Response Token Type: {token_data.get('token_type')}")
        assert login_response.status_code == 200
        assert "access_token" in token_data
        access_token = token_data["access_token"]

        print("\n--- 5. Testing Protected Endpoint (/api/me) without Token ---")
        unauth_me = await client.get("/api/me")
        print(f"Status Code: {unauth_me.status_code}")
        assert unauth_me.status_code == 401

        print("\n--- 6. Testing Protected Endpoint (/api/me) with Valid Token ---")
        auth_me = await client.get("/api/me", headers={"Authorization": f"Bearer {access_token}"})
        print(f"Status Code: {auth_me.status_code}")
        print(f"Response: {auth_me.json()}")
        assert auth_me.status_code == 200
        assert auth_me.json()["email"] == test_email

        print("\n✅ ALL API TESTS PASSED SUCCESSFULLY AGAINST MONGODB ATLAS!")

if __name__ == "__main__":
    try:
        asyncio.run(run_tests())
    except Exception as e:
        print(f"\n❌ TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
