# Sign-In: User Authentication Service

The `sign-in` service is an independent backend authentication microservice built with **FastAPI**, **MongoDB Atlas (Motor async driver)**, and **JWT (JSON Web Tokens)** with bcrypt password hashing.

---

## 📁 Service Structure

```
sign-in/
├── main.py              # FastAPI app with authentication endpoints
├── test_api.py          # Asynchronous integration test suite (httpx + ASGITransport)
├── .env                 # Environment secrets (MONGO_URI, SECRET_KEY)
└── README.md            # This documentation file
```

---

## ⚙️ Running the Service

Ensure the main workspace virtual environment is activated:
```bash
source ../.venv/bin/activate  # From inside sign-in directory
# OR from workspace root:
source .venv/bin/activate
```

### 1. Configure Environment Variables (`.env`)
Ensure `sign-in/.env` contains your MongoDB connection string and JWT secret:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/
SECRET_KEY=your_secure_jwt_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 2. Start the Authentication FastAPI Server
```bash
cd sign-in
uvicorn main:app --reload --port 8000
```
Server runs on `http://localhost:8000`. API documentation available at `http://localhost:8000/docs`.

---

## 🔑 API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| **POST** | `/api/register` | Register new user (email, password) | No |
| **POST** | `/api/login` | Login, returns OAuth2 JWT access token | No |
| **GET** | `/api/me` | Retrieve authenticated user profile | Yes (Bearer Token) |

---

## 🧪 Running Integration Tests

Run full end-to-end integration tests against MongoDB Atlas:
```bash
cd sign-in
python test_api.py
```
Outputs test assertions for registration, login token issue, and protected profile access.
