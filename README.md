# AthletesOfIraq

Here is the complete `README.md` file content. You can copy the code block below and paste it directly into your file.

````markdown
# 🏅 Athletes Registry System (MERN)

A robust backend system for managing athlete registries, designed with a microservice-like architecture separating **Admin Management** and **Athlete Records**.

Built with **Express.js** and **MongoDB**, featuring strict Admin verification middleware to ensure only authorized personnel can access or modify athlete data.

## 📂 System Architecture

The backend consists of two main services:
1.  **Admin Service (Port 3001):** Handles Admin authentication and profile updates.
2.  **Athletes Service (Port 3003):** Handles CRUD operations for athletes, secured by Admin ID validation.

---

## 🛠 Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB (Mongoose ODM)
* **Security:** Custom Admin Verification Middleware

---

## 🚀 Prerequisites & Setup

### 1. Environment Variables
Create a `.env` file in the root directory containing your MongoDB connection string and port configurations:

```env
CONNECTION_STRING=mongodb+srv://<your_username>:<your_password>@cluster.mongodb.net/your_db_name
ATHLETES_PORT=3003
````

### 2\. Installation

Open your terminal in the project root and install the dependencies:

```bash
npm install
```

### 3\. Running the Services

You need to run the services. Depending on your `package.json` scripts, you might run them individually:

```bash
# Terminal 1: Start Admin Service
node Admin.js

# Terminal 2: Start Athlete Service
node Athlete.js
```

-----

## 🔐 1. Admin Service API

**Base URL:** `http://localhost:3001`

### 🔹 Sign In

Authenticates an admin.
*Note: This system uses a strict authentication method requiring all personal details to match.*

  * **Endpoint:** `POST /Admins/signin`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "securePassword123",
  "phone_number": "+1234567890",
  "ID_number": "ADM-888"
}
```

### 🔹 Update Admin Profile

Updates admin details. Requires the current `authentication_password` to verify identity before saving changes.

  * **Endpoint:** `PUT /Admins/update`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "_id": "65123abc...",
  "name": "Admin User Updated",
  "email": "newemail@example.com",
  "authentication_password": "securePassword123"
}
```

*(Note: `authentication_password` must match the current password stored in the DB)*

-----

## 🏃 2. Athletes Service API

**Base URL:** `http://localhost:3003`

**⚠️ Security Notice:** All Athlete APIs are protected. You **must** include a valid `admin_id` in the request body for every request. If the ID is missing or incorrect, the server will reject the request.

### 🔹 Create New Athlete

Registers a new athlete in the system. Checks for duplicate `ID_number` before creation.

  * **Endpoint:** `POST /athletes/create`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "admin_id": "65123abc...",
  "ID_number": "ATH-001",
  "full_name": "Jordan Burroughs",
  "age": 34,
  "phone_number": "+15550192834",
  "place_of_birth": "New Jersey, USA",
  "place_of_residence": "Lincoln, Nebraska",
  "chronic_diseases": ["Asthma"],
  "injuries": [
    { "name": "ACL Tear", "description": "Grade 2 tear on left knee" }
  ],
  "height": 174,
  "weight": 74,
  "sports_and_experience": {
    "Wrestling": 12,
    "Judo": 4
  },
  "achievements": ["Olympic Gold 2012"],
  "past_teams": ["Team USA"],
  "current_team": "Sunkist Kids"
}
```

### 🔹 Retrieve All Athletes

Fetches a list of all athletes sorted by registration date.
*Changed to POST to securely accept the Admin ID in the body.*

  * **Endpoint:** `POST /athletes/all`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "admin_id": "65123abc..."
}
```

### 🔹 Update Athlete

Updates an existing athlete's data. Uses `ID_number` to find the athlete.
*To add/remove injuries or achievements, send the complete new array.*

  * **Endpoint:** `PUT /athletes/update`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "admin_id": "65123abc...",
  "ID_number": "ATH-001",
  "current_team": "Team USA (Senior Squad)",
  "weight": 75,
  "injuries": [
    { "name": "ACL Tear", "description": "Fully Recovered" },
    { "name": "Sprained Ankle", "description": "Minor injury during training" }
  ]
}
```

### 🔹 Delete Athlete

Permanently removes an athlete from the database.

  * **Endpoint:** `DELETE /athletes/delete`
  * **Content-Type:** `application/json`

**Sample Request Body:**

```json
{
  "admin_id": "65123abc...",
  "ID_number": "ATH-001"
}
```

-----

## 🛑 Error Codes Reference

| Status Code | Meaning | Common Cause |
| :--- | :--- | :--- |
| **200** | OK | Success |
| **201** | Created | Successfully created a new record |
| **400** | Bad Request | Missing fields (e.g., `ID_number`) |
| **401** | Unauthorized | Admin not found or Password mismatch |
| **403** | Forbidden | `admin_id` is missing from request body |
| **409** | Conflict | Athlete `ID_number` already exists |
| **404** | Not Found | Athlete or Admin ID not found in DB |
| **500** | Server Error | Database connection issues or code errors |

```

### Next Step
With the backend completely secured and documented, would you like to start building the **React Frontend** to connect to these APIs?
```