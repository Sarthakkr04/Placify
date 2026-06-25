# 🎓 Placify — Complete Setup & Run Guide

Placify is a full-stack placement management platform.

- **Backend** → Spring Boot (Java), REST API, JWT auth, MySQL
- **Frontend** → React + Vite

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Step 1 — MySQL Setup](#step-1--mysql-setup)
4. [Step 2 — Run Backend](#step-2--run-backend)
5. [Step 3 — Run Frontend](#step-3--run-frontend)
6. [Step 4 — Open the App](#step-4--open-the-app)
7. [Default Accounts](#default-accounts)
8. [Sign Up Flow](#sign-up-flow)
9. [Features & Pages](#features--pages)
10. [Configuration](#configuration)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

You need these tools installed before running the project.

### 1. Java JDK 17 or 21

- Download: https://www.oracle.com/java/technologies/downloads/
- Install and note the installation path (e.g. `C:\Program Files\Java\jdk-21`)

Verify:
```
java -version
```
Expected output: `java version "21.x.x"` or `java version "17.x.x"`

---

### 2. MySQL 8.0

- Download: https://dev.mysql.com/downloads/installer/
- During install, set root password to `root` (or remember it — you'll need it)
- Make sure MySQL service is running

Verify:
```
mysql -u root -p
```
Type your password. If you get a MySQL prompt `mysql>`, it's working.

---

### 3. Node.js 18 or higher

- Download: https://nodejs.org/ (choose LTS version)

Verify:
```
node -v
npm -v
```
Expected: `v18.x.x` or higher

---

## Project Structure

```
placify/
├── placify-backend-main/       ← Spring Boot backend (Java)
│   ├── src/
│   │   └── main/
│   │       ├── java/com/placify/
│   │       │   ├── config/     ← Security, CORS, DataInitializer
│   │       │   ├── controller/ ← REST API endpoints
│   │       │   ├── model/      ← Database entities
│   │       │   ├── repository/ ← Database queries
│   │       │   ├── service/    ← Business logic
│   │       │   └── security/   ← JWT authentication
│   │       └── resources/
│   │           └── application.properties  ← All backend config
│   └── mvnw / mvnw.cmd         ← Maven wrapper (no Maven install needed)
│
└── placify-frontend-main/      ← React frontend
    ├── src/
    │   ├── api/config.js       ← Backend URL (change this if needed)
    │   ├── context/            ← Auth state management
    │   ├── components/         ← Shared components (Layout, Sidebar)
    │   └── pages/              ← All pages
    └── package.json
```

---

## Step 1 — MySQL Setup

### Create the database

Open your terminal and log in to MySQL:

```bash
mysql -u root -p
```

Then run:

```sql
CREATE DATABASE placify_db;
EXIT;
```

That's all. The app automatically creates all tables on first start.

---

### If your MySQL password is NOT `root`

Open this file:
```
placify-backend-main/src/main/resources/application.properties
```

Find this line and change `root` to your password:
```properties
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:root}
```

---

## Step 2 — Run Backend

Open a terminal and navigate to the backend folder.

### Windows (PowerShell) ✅ Recommended

```powershell
cd placify-backend-main
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd spring-boot:run
```

> If your JDK is installed at a different path, update the path above.
> To find it: `where java` or check `C:\Program Files\Java\`

### Windows (Command Prompt)

```cmd
cd placify-backend-main
set JAVA_HOME=C:\Program Files\Java\jdk-21
mvnw.cmd spring-boot:run
```

### Mac / Linux

```bash
cd placify-backend-main
export JAVA_HOME=/usr/local/opt/openjdk@21   # Mac (Homebrew)
# OR
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64  # Ubuntu/Debian
chmod +x mvnw
./mvnw spring-boot:run
```

---

### ⏳ First Run Note

The first run downloads all Maven dependencies from the internet.
This takes **3–8 minutes** depending on your connection speed.
Subsequent runs take **~15 seconds**.

---

### ✅ Backend is ready when you see:

```
Started PlacifyApplication in XX seconds
```

Backend runs at: **http://localhost:8080**

---

## Step 3 — Run Frontend

Open a **NEW / second terminal** (keep the backend terminal open).

```bash
cd placify-frontend-main
npm install
npm run dev
```

`npm install` only needs to run once (or when dependencies change).
After that, just `npm run dev`.

### ✅ Frontend is ready when you see:

```
VITE v5.x.x  ready in XXXX ms
➜  Local:   http://localhost:5173/
```

> If port 5173 is busy, Vite auto-picks 5174. Check the terminal output for the URL.

---

## Step 4 — Open the App

Open your browser and go to:

```
http://localhost:5173
```

Both backend (8080) and frontend (5173) must be running at the same time.

---

## Default Accounts

These accounts are automatically created every time the backend starts.

| Role  | Username   | Password   | Access              |
|-------|------------|------------|---------------------|
| Admin | `admin`    | `admin123` | Full admin access   |
| User  | `testuser` | `password123` | Standard user    |

> The admin password is **reset to `admin123` on every backend restart**, so always use this password after a fresh start.

---

## Sign Up Flow

You can also create your own account:

1. Go to `http://localhost:5173/signup`
2. Fill in the form (username, email, password, name)
3. Click **Sign Up** → you'll be taken to an OTP verification page
4. Enter OTP: **`123456`** — this always works without needing a real email
5. Click Verify → you're logged in ✅

> **Why 123456?** Real OTPs require a SendGrid email API key which costs money. For local development, `123456` is a built-in bypass.

---

## Features & Pages

| Feature | URL | Who can access |
|---------|-----|----------------|
| Login | `/login` | Everyone |
| Sign Up | `/signup` | Everyone |
| Dashboard (Jobs) | `/dashboard` | All users |
| Resume Optimizer (ATS Score) | `/resume-optimizer` | All users |
| AI Chatbot | `/chatbot` | All users |
| Company Insights | `/company-insights` | All users |
| Interview Prep | `/interview-prep` | All users |
| Salary Analyzer | `/salary-analyzer` | All users |
| Email Dashboard | `/email-dashboard` | All users |
| My Profile | `/profile` | All users |
| Admin Panel | `/admin` | Admin only |
| User Management | `/user-management` | Admin only |

---

## Configuration

All backend settings are in one file:
```
placify-backend-main/src/main/resources/application.properties
```

All frontend API settings are in one file:
```
placify-frontend-main/src/api/config.js
```

### Change backend port (default: 8080)

In `application.properties`:
```properties
server.port=9090
```

Then update the frontend too in `src/api/config.js`:
```js
export const API_BASE_URL = 'http://localhost:9090';
```

### Change MySQL credentials

```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Enable real email sending (optional)

Sign up free at https://sendgrid.com, get an API key, then:
```properties
sendgrid.api.key=SG.your-real-key-here
sendgrid.from.email=your-verified-email@domain.com
```

### Enable Gmail OAuth for Email Inbox (optional)

1. Go to https://console.cloud.google.com
2. Create a project → enable Gmail API → create OAuth 2.0 credentials
3. Set authorized redirect URI to: `http://localhost:8080/api/email/oauth/callback`
4. Update:
```properties
google.oauth.client-id=your-client-id
google.oauth.client-secret=your-client-secret
google.oauth.redirect-uri=http://localhost:8080/api/email/oauth/callback
```

---

## Troubleshooting

### ❌ `JAVA_HOME not found` or `mvnw not recognized`

**Windows PowerShell:**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd spring-boot:run
```

**Windows CMD:**
```cmd
set "JAVA_HOME=C:\Program Files\Java\jdk-21"
mvnw.cmd spring-boot:run
```

Find your Java install path:
```powershell
Get-ChildItem "C:\Program Files\Java"
```

---

### ❌ `Cannot connect to MySQL` / `Access denied`

1. Make sure MySQL is running:
   - **Windows:** `net start MySQL80` (or open Services → start MySQL80)
   - **Mac:** `brew services start mysql`
   - **Linux:** `sudo service mysql start`

2. Make sure the database exists:
   ```sql
   CREATE DATABASE IF NOT EXISTS placify_db;
   ```

3. Check your password in `application.properties` matches your MySQL root password

---

### ❌ `Public Key Retrieval is not allowed`

Already fixed — the DB URL includes `allowPublicKeyRetrieval=true`. If you still see this, check `application.properties` has:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/placify_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
```

---

### ❌ Maven SSL error on first run (Windows with JDK 21)

This happens because JDK 21's truststore doesn't include Maven Central's cert.

Run this once in PowerShell (as normal user):
```powershell
# Save the cert
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Invoke-WebRequest -Uri "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip" -OutFile "$env:TEMP\maven.zip" -UseBasicParsing

# Extract it
Expand-Archive "$env:TEMP\maven.zip" -DestinationPath "C:\Users\$env:USERNAME\.m2\wrapper\dists\apache-maven-3.9.6-bin\3311e1d4\" -Force
```

---

### ❌ Login fails with 401 Unauthorized

- Use exactly `admin` / `admin123` — passwords are reset every backend start
- If you changed the password, restart the backend to reset it
- Or sign up a new account and use OTP `123456`

---

### ❌ Frontend shows blank page / Network Error

- The backend must be running at **http://localhost:8080**
- Check `placify-frontend-main/src/api/config.js`:
  ```js
  export const API_BASE_URL = 'http://localhost:8080';
  ```
- Open browser DevTools (F12) → Network tab → look for failed requests

---

### ❌ Port 5173 already in use

Vite automatically tries 5174, 5175, etc. Just check the terminal:
```
➜  Local:   http://localhost:5174/
```
Use whatever URL it shows.

---

### ❌ `403 Forbidden` on any page

This means you hit a protected route without being logged in, or your JWT token expired.
- Go to `/login` and log in again
- If it happens right after starting: the backend may still be loading — wait for `Started PlacifyApplication` in the backend terminal

---

## Quick Reference Card

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  PLACIFY — QUICK START
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1. MySQL:     CREATE DATABASE placify_db;

  2. Backend:   cd placify-backend-main
                (PowerShell) $env:JAVA_HOME="C:\Program Files\Java\jdk-21"
                .\mvnw.cmd spring-boot:run
                → Wait for: Started PlacifyApplication

  3. Frontend:  cd placify-frontend-main
                npm install   (first time only)
                npm run dev
                → Open: http://localhost:5173

  4. Login:     admin / admin123

  5. Sign up:   Use OTP 123456 to verify email

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Backend:   http://localhost:8080
  Frontend:  http://localhost:5173
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```
