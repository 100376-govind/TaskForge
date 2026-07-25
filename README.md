# TaskForge - Task Management Application

A full-stack Task Management application built with React + Vite frontend and Node.js + Express backend, configured strictly for local development.

---

## 🛠️ Local Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB Server running on `mongodb://127.0.0.1:27017` (or MongoDB Atlas URI)

---

## 🚀 Local Setup Instructions

### 1. Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure `.env` is configured for local development:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/taskforge
   JWT_SECRET=taskforge_super_secure_jwt_secret_key_2026_prod
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The backend server will run on:* **`http://localhost:5000`**

---

### 2. Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure `.env` is configured for local API access:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will run on:* **`http://localhost:5173`**

---

## 💻 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, React Hot Toast, Lucide Icons
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Bcrypt
