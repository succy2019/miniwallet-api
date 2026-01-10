# 🎓 Authentication System Explained - For Beginners

## 📚 Table of Contents
1. [What is Authentication?](#what-is-authentication)
2. [Key Technologies Explained](#key-technologies-explained)
3. [The Complete Flow with Examples](#the-complete-flow)
4. [File Structure Explained](#file-structure-explained)
5. [Common Questions](#common-questions)

---

## What is Authentication?

**Authentication** = Proving you are who you say you are

**Think of it like:**
- 🏠 **House Key:** Only people with the right key can enter
- 🎫 **Concert Ticket:** Shows you're allowed to be there
- 🪪 **ID Card:** Proves your identity

In our app:
- **Registration** = Getting your key/ticket
- **Login** = Showing your key to enter
- **Token** = Your digital key that proves you're logged in

---

## Key Technologies Explained

### 1. 🔐 Bcrypt (Password Security)

**What it does:** Scrambles passwords so they can't be read

**Example:**
```
Your password: "SecurePass123"
After bcrypt:  "$2b$10$N9qo8uLOickgx2ZM8fXBpOTl..."

Even if someone steals the database, they can't read your password!
```

**How it works:**
1. You type password: `SecurePass123`
2. Bcrypt scrambles it: `$2b$10$abc123xyz...`
3. Database stores the scrambled version
4. When you login, bcrypt scrambles your input again and compares
5. If they match → you're in!

**Why we use it:**
- ❌ DON'T store passwords as plain text: `"SecurePass123"`
- ✅ DO hash them: `"$2b$10$N9qo8uLOickgx2ZM8fXBpOTl..."`

---

### 2. 🎫 JWT (JSON Web Token)

**What it is:** A digital ticket that proves you're logged in

**Think of it like:**
- A theme park wristband that shows you paid to enter
- You wear it all day and can go on any ride
- Staff checks your wristband, not your ticket again

**Structure:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9  ← Header (Algorithm info)
.
eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwidXNlcklkIjoiYWJjMTIzIn0  ← Payload (Your data)
.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c  ← Signature (Verification)
```

**What's inside (Payload):**
```json
{
  "sub": "user-id-12345",
  "email": "john@example.com",
  "iat": 1704539445,  // When it was created
  "exp": 1704625845   // When it expires (24h later)
}
```

**How we use it:**
1. You login → Server creates a token
2. Server sends token to you
3. You save it (in browser/app)
4. For each request, you send the token
5. Server checks if token is valid
6. If valid → you can access protected data

---

### 3. 🛂 Passport (Authentication Middleware)

**What it is:** A security guard that checks your token

**Job:** 
- Receives your token
- Verifies it's real and not expired
- Gets your user data from database
- Lets you through if everything is OK

**In our app:**
- `JwtStrategy` = Defines HOW to check tokens
- `JwtAuthGuard` = The actual guard that blocks unauthorized users

---

## The Complete Flow

### 🎬 Scenario 1: New User Registration

```
┌─────────┐                                              ┌──────────┐
│  USER   │                                              │ DATABASE │
└────┬────┘                                              └────┬─────┘
     │                                                        │
     │ 1. POST /auth/register                                │
     │    {                                                   │
     │      "email": "john@example.com",                     │
     │      "password": "SecurePass123"                      │
     │    }                                                   │
     ├──────────────────────────────────────────────────┐    │
     │                                                   │    │
     │                                          2. Check if  │
     │                                            email exists?
     │                                                   │    │
     │                                                   └───►│
     │                                                        │
     │                                           3. Not found │
     │                                                   ┌────┘
     │                                                   │
     │                                      4. Hash password  │
     │                                       SecurePass123 →  │
     │                                       $2b$10$abc...    │
     │                                                   │
     │                                      5. Save user │
     │                                                   └────┐
     │                                                        │
     │                                            6. User saved
     │                                                   ┌────┘
     │                                                   │
     │                                  7. Generate JWT token
     │                                                   │
     │ 8. Response:                                      │
     │    {                                              │
     │      "user": {...},                               │
     │      "access_token": "eyJhbGc..."                 │
     │    }                                              │
     │◄───────────────────────────────────────────────────    │
     │                                                        │
     │ 9. Save token for future requests                     │
     │                                                        │
```

**Step-by-step explanation:**

1. **User sends registration data** → Email, password, etc.
2. **System checks database** → Is this email already registered?
3. **Email is available** → Good, we can proceed
4. **Hash the password** → Convert "SecurePass123" to "$2b$10$abc..."
5. **Save to database** → Store user with hashed password
6. **User saved successfully**
7. **Generate JWT token** → Create a digital ticket
8. **Send response** → User data + token
9. **User saves token** → Will use for future requests

---

### 🎬 Scenario 2: User Login

```
┌─────────┐                                              ┌──────────┐
│  USER   │                                              │ DATABASE │
└────┬────┘                                              └────┬─────┘
     │                                                        │
     │ 1. POST /auth/login                                   │
     │    {                                                   │
     │      "email": "john@example.com",                     │
     │      "password": "SecurePass123"                      │
     │    }                                                   │
     ├──────────────────────────────────────────────────┐    │
     │                                                   │    │
     │                                         2. Find user   │
     │                                            by email?   │
     │                                                   │    │
     │                                                   └───►│
     │                                                        │
     │                                        3. User found:  │
     │                                           {            │
     │                                             email: ... │
     │                                             password: $2b$10$abc...
     │                                           }            │
     │                                                   ┌────┘
     │                                                   │
     │                                   4. Compare passwords:
     │                                      Input: "SecurePass123"
     │                                      Hash it → $2b$10$abc...
     │                                      DB Hash:  $2b$10$abc...
     │                                      Match? ✓ Yes!     │
     │                                                        │
     │                                  5. Generate JWT token │
     │                                                        │
     │ 6. Response:                                           │
     │    {                                                   │
     │      "user": {...},                                    │
     │      "access_token": "eyJhbGc..."                      │
     │    }                                                   │
     │◄────────────────────────────────────────────────────   │
     │                                                        │
     │ 7. Save token                                          │
     │                                                        │
```

**Step-by-step explanation:**

1. **User sends login credentials** → Email and password
2. **Find user in database** → Search by email
3. **User exists** → Get user data including hashed password
4. **Compare passwords:**
   - Hash the input password
   - Compare with stored hash
   - If they match → Password is correct!
5. **Generate new JWT token** → Fresh digital ticket
6. **Send response** → User data + token
7. **User saves token** → Will use for protected routes

---

### 🎬 Scenario 3: Accessing Protected Route

```
┌─────────┐                                              ┌──────────┐
│  USER   │                                              │ DATABASE │
└────┬────┘                                              └────┬─────┘
     │                                                        │
     │ 1. GET /auth/profile                                  │
     │    Headers:                                            │
     │    Authorization: Bearer eyJhbGc...                    │
     ├──────────────────────────────────────────────────┐    │
     │                                                   │    │
     │                                      2. Extract token  │
     │                                         from header    │
     │                                                   │    │
     │                                      3. Verify token:  │
     │                                         - Valid signature?
     │                                         - Not expired? │
     │                                         ✓ All good!    │
     │                                                   │    │
     │                                      4. Decode token:  │
     │                                         {              │
     │                                           sub: "user-id-123"
     │                                           email: "john@..."
     │                                         }              │
     │                                                   │    │
     │                                      5. Get user from DB
     │                                         by ID          │
     │                                                   └───►│
     │                                                        │
     │                                           6. User found│
     │                                                   ┌────┘
     │                                                   │
     │ 7. Response: User profile data                    │
     │    {                                              │
     │      "id": "user-id-123",                         │
     │      "email": "john@example.com",                 │
     │      "wallets": [...]                             │
     │    }                                              │
     │◄────────────────────────────────────────────────────   │
     │                                                        │
```

**Step-by-step explanation:**

1. **User sends request with token** → Token in Authorization header
2. **Extract token** → Get it from the header
3. **Verify token:**
   - Check signature (is it real?)
   - Check expiration (is it still valid?)
   - Both OK? Continue!
4. **Decode token** → Read the user ID and email
5. **Get user from database** → Use ID from token
6. **User found** → Get their full data
7. **Send response** → Return user profile

---

## File Structure Explained

```
src/auth/
│
├── dto/                          ← Data Transfer Objects (What data to send/receive)
│   ├── register.dto.ts           ← Rules for registration data
│   └── login.dto.ts              ← Rules for login data
│
├── guards/                       ← Security Guards (Protect routes)
│   └── jwt-auth.guard.ts         ← Checks if user has valid token
│
├── strategies/                   ← Authentication Strategies
│   └── jwt.strategy.ts           ← How to validate JWT tokens
│
├── auth.controller.ts            ← Handles HTTP requests (Routes)
├── auth.service.ts               ← Business logic (The brain)
└── auth.module.ts                ← Connects everything together
```

### What Each File Does:

#### 1. **DTOs (Data Transfer Objects)**
```typescript
// register.dto.ts
// Defines WHAT data we need and RULES for it
export class RegisterDto {
  @IsEmail()              // Must be valid email
  email: string;
  
  @MinLength(8)           // Must be 8+ characters
  password: string;
}
```
**Job:** Validate incoming data

---

#### 2. **Controller**
```typescript
// auth.controller.ts
// Handles HTTP requests
@Post('register')
async register(@Body() data: RegisterDto) {
  return this.authService.register(data);
}
```
**Job:** Receive requests, call service, return response

---

#### 3. **Service**
```typescript
// auth.service.ts
// Business logic
async register(data: RegisterDto) {
  // 1. Check if user exists
  // 2. Hash password
  // 3. Save to database
  // 4. Generate token
  // 5. Return response
}
```
**Job:** Do the actual work (business logic)

---

#### 4. **Strategy**
```typescript
// jwt.strategy.ts
// How to validate tokens
async validate(payload) {
  // Extract user ID from token
  // Find user in database
  // Return user
}
```
**Job:** Validate JWT tokens

---

#### 5. **Guard**
```typescript
// jwt-auth.guard.ts
// Protect routes
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```
**Job:** Block unauthorized users

---

## Common Questions

### Q1: Why hash passwords?
**A:** If someone steals your database, they can't read passwords!
- Plain text: `"SecurePass123"` ❌ (Anyone can read it)
- Hashed: `"$2b$10$abc..."` ✅ (Impossible to reverse)

### Q2: What's the difference between hashing and encryption?
**A:**
- **Encryption:** Two-way (can be decrypted)
  - `encrypt("hello")` → `"xyz123"`
  - `decrypt("xyz123")` → `"hello"`
- **Hashing:** One-way (cannot be reversed)
  - `hash("hello")` → `"abc789"`
  - `reverse("abc789")` → ❌ Impossible!

### Q3: Why use JWT instead of sessions?
**A:**
- **Sessions:** Server stores who's logged in (uses memory)
- **JWT:** Token contains all info (no server memory needed)
- **JWT is better for:** APIs, mobile apps, microservices

### Q4: Can someone fake a JWT token?
**A:** No! Because:
1. Token is signed with secret key
2. Any change to the token breaks the signature
3. Server verifies signature before accepting token

### Q5: What happens when token expires?
**A:** User must login again to get a new token

### Q6: Where should I store the token?
**A:**
- **Web apps:** localStorage or httpOnly cookie
- **Mobile apps:** Secure storage (iOS Keychain, Android KeyStore)
- **Never:** Plain text files or git repositories

### Q7: How does the guard know which strategy to use?
**A:** 
```typescript
@UseGuards(JwtAuthGuard)
         ↓
    extends AuthGuard('jwt')
                        ↓
              JwtStrategy (finds this automatically)
```

---

## 🎯 Quick Reference

### Complete Authentication Flow in 5 Steps:

1. **Register/Login** → Get JWT token
2. **Save token** → Store it securely
3. **Send token** → Include in Authorization header
4. **Server validates** → Checks token is real and not expired
5. **Access granted** → You can access protected data

### Making Protected Requests:

```javascript
// 1. After login, save the token
const token = response.access_token;

// 2. For protected requests, include it:
fetch('http://localhost:3000/auth/profile', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

---

## 💡 Tips for Beginners

1. **Start Simple:** Test registration and login first
2. **Use Postman/Thunder Client:** Easier than writing frontend code
3. **Check Logs:** Look at terminal to see what's happening
4. **Read Error Messages:** They tell you what went wrong
5. **One Step at a Time:** Don't try to understand everything at once

---

## 🚀 You're Ready!

Now you understand:
- ✅ What bcrypt, JWT, and Passport do
- ✅ How registration works
- ✅ How login works
- ✅ How protected routes work
- ✅ What each file does
- ✅ How to test everything

Go test your authentication system! 🎉

Check [TESTING_GUIDE.md](./TESTING_GUIDE.md) for step-by-step testing instructions.
