# 🌍 Sarthi AI — Intelligent AI Travel Planner & Companion

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Groq AI](https://img.shields.io/badge/Groq_AI-Llama_3_%2F_GPT--OSS-F55036?style=for-the-badge&logo=openai&logoColor=white)](https://groq.com/)

**Sarthi AI** is a full-stack, AI-powered travel planning application designed to turn travel dreams into structured, day-by-day itineraries in seconds. Built with a sleek glassmorphic UI, real-time AI itinerary generation, interactive Leaflet maps, and an intelligent AI travel assistant, Sarthi AI provides end-to-end trip organization and personalization.

---

## ✨ Key Features

- 🤖 **AI Itinerary Generator**: Generate tailored day-by-day itineraries with morning, afternoon, and evening activities, local food recommendations, estimated costs, and travel tips powered by **Groq AI**.
- 💬 **Interactive AI Travel Assistant**: Conversational assistant capable of refining itineraries, suggesting hidden gems, budgeting advice, and travel tips.
- 🗺️ **Interactive Geographic Maps**: Visualize trip destinations, accommodations, and activity hotspots with integrated **Leaflet** maps.
- 🔄 **Day-by-Day Regeneration**: Modify and regenerate individual days or activities without losing the rest of your itinerary.
- 📊 **User Dashboard & Analytics**: Comprehensive dashboard tracking upcoming trips, past adventures, total budget expenditure, and travel stats.
- 🧭 **Dynamic Destination Explorer**: Explore trending destinations, curated travel ideas, and seasonal recommendations.
- 🔐 **Secure Authentication**: Complete user authentication system using **JWT (JSON Web Tokens)** and **bcryptjs** password hashing.
- 🎨 **Modern Glassmorphic UI**: Built with React 19, Tailwind CSS v4, Lucide Icons, and smooth micro-animations using Framer Motion.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS v4, Tailwind Animate
- **Icons & Animations**: Lucide React, Framer Motion
- **Maps**: Leaflet & React-Leaflet
- **Forms & State**: React Hook Form, Custom Context API (AuthContext, ThemeContext)
- **Routing**: React Router v7

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 5
- **Database**: MongoDB (via Mongoose ODM)
- **AI Engine**: Groq SDK (`groq-sdk`)
- **Security**: Helmet, Express Rate Limit, CORS, bcryptjs, JSON Web Token (JWT)

---

## 📁 Project Architecture

```
AI-TRAVEL-PLANNER/
├── public/                 # Static assets and icons
├── src/                    # Frontend source code
│   ├── assets/             # Images and local media
│   ├── components/         # Reusable UI components (Navbar, Footer, Map, Modals)
│   ├── config/             # App & API configurations
│   ├── context/            # Global context providers (Auth, Theme)
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Layout wrappers
│   ├── pages/              # Main route views (Home, Explore, Planner, Dashboard, etc.)
│   ├── services/           # Frontend API client and service layer
│   └── utils/              # Helper functions and formatting utilities
├── server/                 # Backend source code
│   ├── config/             # Database connection & Groq setup
│   ├── controllers/        # Request handling logic (Auth, Trip, User)
│   ├── middleware/         # Auth verification and error middlewares
│   ├── models/             # Mongoose schemas (User, Trip)
│   ├── routes/             # Express API route declarations
│   ├── utils/              # AI prompt templates & helpers
│   ├── app.js              # Express app configuration
│   └── index.js            # Server entry point
├── package.json            # Root & frontend scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or higher)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster)
- [Groq Cloud API Key](https://console.groq.com/)

---

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Abhiishek5498/SarthiAI-travel-planner.git
   cd AI-TRAVEL-PLANNER
   ```

2. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   cd ..
   ```

---

### ⚙️ Environment Configuration

#### Backend Configuration
Create a `.env` file inside the `server/` directory (you can reference `server/.env.example`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/sarthi-travel

# JWT Secrets
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Groq AI Configuration
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
```

---

### 🏃 Running the Application

You can start both the frontend and backend servers simultaneously from the root directory:

```bash
npm run dev
```

Or run them individually in separate terminals:

- **Frontend Client** (Runs on `http://localhost:5173`):
  ```bash
  npm run dev:frontend
  ```
- **Backend API Server** (Runs on `http://localhost:5000`):
  ```bash
  npm run dev:backend
  ```

---

## 🔌 API Endpoints Reference

### 🔑 Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | Public |
| `GET` | `/api/auth/me` | Fetch currently logged-in user profile | Protected |

### ✈️ Trips & AI Planning (`/api/trips`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/trips/explore` | Dynamic Groq-powered explore recommendations | Public |
| `GET` | `/api/trips/dashboard` | User trip statistics & overview metrics | Protected |
| `POST` | `/api/trips/generate` | Generate AI itinerary & save trip | Protected |
| `POST` | `/api/trips/chat` | Chat with the AI travel companion | Protected |
| `GET` | `/api/trips` | Get all saved trips for current user | Protected |
| `GET` | `/api/trips/:id` | Get details for a specific trip | Protected |
| `GET` | `/api/trips/:id/weather`| Fetch weather conditions for destination | Protected |
| `PUT` | `/api/trips/:id` | Update trip details or regenerate full plan | Protected |
| `PATCH`| `/api/trips/:id/day` | Regenerate a single day in an itinerary | Protected |
| `DELETE`| `/api/trips/:id` | Delete a trip | Protected |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/Abhiishek5498/SarthiAI-travel-planner/issues).

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [ISC License](LICENSE).
