# SkillSwap – Peer-to-Peer Skill Exchange Platform

SkillSwap is a MERN stack application that allows users to barter their skills without any monetary transactions.

## Tech Stack
* **Frontend:** React (Vite) + Tailwind CSS + Redux Toolkit
* **Backend:** Node.js + Express.js
* **Database:** MongoDB (Mongoose)

## Features
* User Authentication (JWT)
* Profile management (Skills offered/wanted)
* Skill Matching Algorithm
* Exchange Request System
* Calendar Booking (React-Calendar)
* Review and Rating System
* Basic Socket.io Chat structure

## Setup Instructions

### Prerequisites
Make sure you have Node.js and MongoDB installed/running. You can also use MongoDB Atlas for a cloud database.

### 1. Database & Environment Setup
Navigate to the `backend` directory and create a `.env` file based on `.env.example`:
```bash
cd backend
cp .env.example .env
```
Update the `MONGO_URI` to point to your MongoDB instance. Make sure to update the `JWT_SECRET` with a secure random string.

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Run the Backend Server
```bash
cd backend
npm run dev
# Server will start on http://localhost:5000
```

### 4. Setup Frontend Environment
Navigate to the `frontend` directory and create a `.env` file based on `.env.example` if needed (or just let Vite use defaults).
```bash
cd frontend
cp .env.example .env
```

### 5. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 6. Run the Frontend App
```bash
cd frontend
npm run dev
# App will strictly run on http://localhost:5173
```

## How the Matching Algorithm Works

The algorithm is defined in `backend/controllers/userController.js` under the `getUserMatches` function.

1.  **Database Query (Targeting Overlap):**
    The system queries the `Users` collection to find users (excluding the current user) who either:
    *   Have at least one skill the current user **wants**.
    *   Want at least one skill the current user **offers**.
2.  **Scoring & Weighting:**
    Once potential matches are retrieved, they are given a score `matchScore`:
    *   **Mutual Skill Match:** It finds the intersection between what User A wants & User B has AND what User B wants & User A has. Each mutual skill overlap adds `10 points` to the score.
    *   **Rating Priority:** The rating of the potential match (out of 5) is scaled up to 20 points. So a 5-star user gets 20 points added to their score `(user.rating / 5) * 20`.
3.  **Sorting & Return:**
    *   The total score is capped at 100%.
    *   The final array is sorted in descending order so the best matches appear first.
    *   *(Note: Complexity could be elevated by introducing matching logic for `Skill Levels` or `Availability overlap` in future updates)*
