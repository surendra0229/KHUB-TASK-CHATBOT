<<<<<<< HEAD
# Academix AI — ChatBot

A full-stack AI chat application built with Node.js, Express, MongoDB, JWT authentication, and the Groq AI API.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js + Express.js |
| Database | MongoDB (Mongoose) |
| Authentication | JSON Web Tokens (JWT) |
| AI Provider | Groq API (`llama-3.1-8b-instant`) |

---

## Project Structure

```
ChatBot/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register / Login logic
│   │   └── chatController.js  # Chat CRUD + AI integration
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT protect middleware
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Chat.js            # Chat + Message schema
│   ├── routes/
│   │   ├── auth.js            # /api/auth routes
│   │   └── chat.js            # /api/chat routes
│   ├── services/
│   │   └── groq.js            # Groq API integration
│   ├── uploads/               # Uploaded file storage
│   ├── .env                   # Environment variables (do not commit)
│   ├── .gitignore
│   ├── package.json
│   └── server.js              # Express app entry point
└── frontend/
    ├── css/
    │   ├── chat.css           # Main chat UI styles
    │   ├── login.css          # Login page styles
    │   └── register.css       # Register page styles
    ├── js/
    │   ├── api.js             # Shared API base URL
    │   ├── auth.js            # Auth guard + user UI
    │   ├── chat.js            # Chat application logic
    │   ├── login.js           # Login form handler
    │   └── register.js        # Register form handler
    ├── index.html             # Main chat page
    ├── login.html             # Login page
    └── register.html          # Register page
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) running locally on port `27017`
- A [Groq API key](https://console.groq.com/)

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ChatBot
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create `backend/.env` (or edit the existing one):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/AIChatBot
JWT_SECRET=your_strong_random_secret_here
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

> ⚠️ **Security:** Use a strong, random string for `JWT_SECRET`. Never commit `.env` to version control.

### 4. Start the backend

```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

The server will start at `http://localhost:5000`.

### 5. Open the frontend

Open `frontend/login.html` directly in your browser, or serve it with any static server:

```bash
# Using Python (optional)
cd frontend
python -m http.server 3000
# Then open http://localhost:3000/login.html
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: `5000`) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key for signing JWTs — must be strong |
| `JWT_EXPIRES_IN` | No | JWT expiry (default: `7d`) |
| `GROQ_API_KEY` | Yes | Your Groq API key |
| `GROQ_MODEL` | No | Groq model to use (default: `llama-3.1-8b-instant`) |

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Create a new account |
| `POST` | `/api/auth/login` | ❌ | Login and receive JWT |
| `GET` | `/api/auth/profile` | ✅ | Get authenticated user info |

**Register body:**
```json
{ "username": "john", "email": "john@example.com", "password": "mypassword" }
```

**Login body:**
```json
{ "email": "john@example.com", "password": "mypassword" }
```

**Response (both):**
```json
{
  "success": true,
  "token": "<jwt>",
  "user": { "id": "...", "username": "john", "email": "john@example.com" }
}
```

---

### Chat — `/api/chat` (all routes require `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/chat` | List all chats for current user |
| `POST` | `/api/chat` | Send a message (creates new chat if no `chatId`) |
| `GET` | `/api/chat/:id` | Get a single chat with all messages |
| `PUT` | `/api/chat/:id` | Rename a chat |
| `DELETE` | `/api/chat/:id` | Delete a chat |
| `POST` | `/api/chat/upload` | Upload a file attachment |

**Send message body:**
```json
{ "message": "What is recursion?", "chatId": "<optional existing chat id>" }
```

**Response:**
```json
{
  "success": true,
  "chatId": "...",
  "response": "Recursion is...",
  "messages": [...],
  "chat": { "id": "...", "title": "...", "messages": [...] }
}
```

---

## Features

- 🔐 JWT-based authentication (register, login, protected routes)
- 💬 Real-time chat with Groq-powered AI responses
- 📁 File/image attachment upload support
- 🗂️ Persistent chat history per user
- ✏️ Rename and 🗑️ delete conversations
- 🌙 Dark / Light theme toggle
- 📱 Responsive design (mobile-friendly)
- 🔍 Client-side chat search

---

## Security Notes

- Passwords are hashed with `bcryptjs` (salt rounds: 10)
- JWTs are verified on every protected route
- Login does not reveal whether an email exists (returns generic `401`)
- User messages are HTML-escaped before rendering (XSS protection)
- CORS is restricted to known origins

---

## License

ISC — see [LICENSE](./LICENSE)
=======
# Academix AI – AI Powered College Assistant Chatbot

![HTML](https://img.shields.io/badge/HTML5-Frontend-orange?logo=html5)
![CSS](https://img.shields.io/badge/CSS3-Styling-blue?logo=css3)
![JavaScript](https://img.shields.io/badge/JavaScript-Programming-yellow?logo=javascript)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-Framework-black?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![Groq](https://img.shields.io/badge/Groq-AI_API-red)
![License](https://img.shields.io/badge/License-MIT-blue)

Academix AI is a modern AI-powered college assistant chatbot inspired by ChatGPT. It helps students by answering academic and college-related questions using the Groq AI API while securely storing conversations in MongoDB.

---

# Project Overview

Academix AI is a full-stack AI chatbot developed using HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and the Groq AI API.

The application provides secure user authentication, persistent chat history, AI-generated responses, responsive design, and a clean ChatGPT-inspired user interface.

The project was built as a learning project and internship assignment to demonstrate full-stack web development skills.

---

# Features

### Authentication

- User Registration
- User Login
- JWT Authentication
- Protected Routes
- Secure Password Hashing (bcrypt)

### AI Chat

- AI-powered responses using Groq API
- Create New Chat
- Continue Existing Conversations
- Chat History
- Delete Chat
- Markdown Response Support
- Typing Animation
- Auto-generated Chat Titles

### File Upload

- Upload Images
- Upload Documents
- Store uploaded files on the server

### User Interface

- ChatGPT-inspired Design
- Responsive Layout
- Sidebar Navigation
- Modern Animations
- User Profile Section
- Mobile Friendly
- Dark Theme / Light Theme Support

### Database

- MongoDB Integration
- Persistent Chat Storage
- User Management
- Conversation History

---

# Tech Stack

## Frontend

- HTML5
- CSS3
- JavaScript (Vanilla)

## Backend

- Node.js
- Express.js

## Database

- MongoDB
- Mongoose

## AI Integration

- Groq API
- Llama 3.1 Model

## Authentication

- JWT (JSON Web Token)
- bcryptjs

## Other Packages

- Axios
- dotenv
- cors
- multer
- nodemon

---

# Project Structure

```
ChatBot/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── groq.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── chatController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Chat.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   └── chat.js
│   │
│   ├── services/
│   │   ├── aiService.js
│   │   └── groq.js
│   │
│   ├── uploads/
│   │
│   ├── utils/
│   │   └── response.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── assets/
│   │   └── logo.png
│   │
│   ├── css/
│   │   ├── chat.css
│   │   ├── login.css
│   │   ├── register.css
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── chat.js
│   │   ├── login.js
│   │   ├── register.js
│   │   └── utils.js
│   │
│   ├── index.html
│   ├── login.html
│   └── register.html
│
├── README.md
└── LICENSE
```

---

# Installation

## 1. Clone the Repository

```bash
git clone https://github.com/surendra0229/KHUB-TASK-CHATBOT.git
```

Move into the project folder:

```bash
cd KHUB-TASK-CHATBOT
```

---

## 2. Install Backend Dependencies

```bash
cd backend

npm install
```

---

## 3. Create Environment Variables

Create a `.env` file inside the `backend` folder.

Example:

```env
MONGO_URI=your_mongodb_connection_string

GROQ_API_KEY=your_groq_api_key

JWT_SECRET=your_secret_key
```

---

## 4. Start Backend Server

```bash
npm run dev
```

The backend will start on:

```
http://localhost:5000
```

---

## 5. Run Frontend

Open the `frontend` folder using VS Code.

Start Live Server.

or simply open

```
index.html
```

---

# Usage

1. Register a new account.

2. Login securely.

3. Start a new conversation.

4. Ask academic or general questions.

5. View previous conversations from the sidebar.

6. Delete conversations when needed.

7. Upload images or documents.

8. Logout securely.

---

# Security Features

- JWT Authentication
- Protected API Routes
- Password Hashing
- Environment Variables
- Secure MongoDB Connection

---

# Future Improvements

- Voice Assistant
- Speech-to-Text
- AI Memory
- Export Chats as PDF
- Chat Search
- Multiple AI Models
- Admin Dashboard
- Email Verification
- OTP Authentication
- Cloud File Storage
- Multi-language Support
- AI Conversation Summaries

---

# Learning Objectives

This project demonstrates knowledge of:

- Frontend Development
- Backend Development
- REST APIs
- MongoDB Database
- Authentication
- AI API Integration
- File Uploads
- Responsive Web Design
- Full Stack Development

---

# Contributing

Contributions are welcome.

1. Fork the repository.

2. Create a new branch.

```bash
git checkout -b feature-name
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push the branch.

```bash
git push origin feature-name
```

5. Open a Pull Request.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Surendra Chennamalli**

GitHub:
https://github.com/surendra0229

Project Repository:
https://github.com/surendra0229/KHUB-TASK-CHATBOT

---

# Acknowledgements

Special thanks to:

- Groq AI
- MongoDB
- Express.js
- Node.js
- Font Awesome
- Open Source Community

---

# If you like this project

If this project helped you or inspired you, consider giving it a ⭐ on GitHub.

Thank you for visiting the repository!
>>>>>>> 8fd7bd834bda11b26299decb159e4d160ae561ab
