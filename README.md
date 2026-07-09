# ChatPulse - Production Real-Time Chat Workspace

ChatPulse is a production-quality, responsive real-time chat application featuring persistent messaging, instant presence status tracking, typing feedback, and multi-room channels (both public groups and direct 1-to-1 DMs). 

Built using a **React + Node/Express + WebSockets + MongoDB Atlas** stack, styled purely in **Material UI (MUI)**.

---

## 🚀 Live Demo & Deployment URLs
*   **Frontend Client**: `https://chatpulse.vercel.app`
*   **Backend REST API & WebSockets Server**: `https://chatpulse-api.onrender.com`

---

## 📁 System Directory Structure
```text
RealTimeChatApp/
├── server/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection setup
│   │   └── socket.js             # WebSockets server adapter
│   ├── controllers/
│   │   ├── authController.js     # User registration, login
│   │   ├── roomController.js     # Room creation, listings
│   │   ├── messageController.js  # Message queries & history
│   │   └── userController.js     # User search
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT route protection
│   │   └── errorMiddleware.js    # Global error interceptor
│   ├── models/
│   │   ├── User.js               # User model & pre-save bcrypt hashing
│   │   ├── Room.js               # Rooms (Group & DM type) schema
│   │   └── Message.js            # Message documents
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── roomRoutes.js         # /api/rooms routes
│   │   ├── messageRoutes.js      # /api/messages routes
│   │   └── userRoutes.js         # /api/users routes
│   ├── socket/
│   │   └── socketHandler.js      # Main WS connection & presence handlers
│   ├── server.js                 # App entry (Express + Socket.io bind)
│   └── package.json
└── frontend/
    ├── vercel.json               # Vercel SPA routing fallback
    ├── public/
    │   ├── index.html            # Main viewport & Plus Jakarta Sans import
    │   └── manifest.json         # PWA basic setup
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js         # Header & Session logout
    │   │   ├── Sidebar.js        # Discord-style panel & Profile card
    │   │   ├── ChatWindow.js     # Message feed viewport & status headers
    │   │   ├── MessageBubble.js  # Bubble shapes, checkmarks, alignment
    │   │   ├── MessageInput.js   # Rich text box & typing emitters
    │   │   ├── TypingIndicator.js# Animated bounce typing notifications
    │   │   ├── OnlineUsers.js    # Listing tab of active server members
    │   │   ├── RoomCard.js       # Channel list items, badges, indicators
    │   │   └── CreateRoomModal.js# Dialog modal to start group channels
    │   ├── context/
    │   │   ├── AuthContext.js    # Sign-in state & persistence managers
    │   │   └── SocketContext.js  # WS connection lifecycle & presence list
    │   ├── hooks/
    │   │   ├── useAuth.js        # Context consumer helper
    │   │   └── useSocket.js      # Socket client consumer helper
    │   ├── services/
    │   │   └── api.js            # Axios client with auto-authorization headers
    │   ├── styles/
    │   │   └── theme.js          # Material UI custom dark theme settings
    │   ├── App.js                # App route structure & guards
    │   └── index.js              # DOM target renderer
```

---

## ⚙️ Environment Configurations

For production security, no credentials or endpoints are hardcoded.

### Backend Environment Variables (`server/.env` or Render Dashboard)
| Variable Name | Example Production Value | Description |
| :--- | :--- | :--- |
| `PORT` | `10000` | Port Node.js binds to (Render sets this dynamically). |
| `MONGODB_URI` | `mongodb+srv://admin:<password>@cluster0.abcde.mongodb.net/prod-db` | Connection string for MongoDB Atlas. |
| `JWT_SECRET` | `d7a5b3f2e196428c0b65f7c32e9a8fbd...` | Long cryptographically secure secret string for token signing. |
| `CLIENT_URL` | `https://chatpulse.vercel.app` | URL of the frontend deployment (strictly limits CORS origins). |
| `NODE_ENV` | `production` | Enforces production optimizations and disables error stack logs. |

### Frontend Environment Variables (Vercel Dashboard)
| Variable Name | Example Production Value | Description |
| :--- | :--- | :--- |
| `REACT_APP_API_URL` | `https://chatpulse-api.onrender.com/api` | Base HTTP endpoint for Express REST APIs. |
| `REACT_APP_SOCKET_URL`| `https://chatpulse-api.onrender.com` | Root WebSocket address for the Socket.io server connection. |

---

## 🛠️ Production Build & Deploy Steps

### 1. MongoDB Atlas Setup
1.  Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and spin up a new Free Shared Cluster.
2.  Under **Network Access**, add IP `0.0.0.0/0` to allow connections from Render's cloud servers.
3.  Under **Database Access**, create a user with Read/Write permissions.
4.  Copy your MongoDB Atlas connection string (replacing `<password>` with your database user password).

### 2. Backend Web Service Deployment on Render
1.  Log in to [Render](https://render.com/) and click **New +** -> **Web Service**.
2.  Connect your repository.
3.  Select details:
    *   **Root Directory**: `server`
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
4.  Click **Advanced** -> **Add Environment Variable** and enter the variables listed in the backend table.
5.  Click **Create Web Service**. Note your deployment URL (e.g. `https://chatpulse-api.onrender.com`).

### 3. Frontend Web Service Deployment on Vercel
1.  Log in to [Vercel](https://vercel.com/) and click **Add New Project**.
2.  Import your git repository containing this project.
3.  Configure the build details:
    *   **Root Directory**: `frontend`
    *   **Framework Preset**: Select **Create React App**
    *   **Build Command**: `npm run build`
    *   **Output Directory**: `build`
4.  Under **Environment Variables**, add:
    *   `REACT_APP_API_URL`: Your Render backend deployment URL + `/api` (e.g. `https://chatpulse-api.onrender.com/api`)
    *   `REACT_APP_SOCKET_URL`: Your Render backend deployment URL (e.g. `https://chatpulse-api.onrender.com`)
5.  Click **Deploy**. Vercel compiles the React app.

*Note: SPA routing is handled by the [`frontend/vercel.json`](file:///home/rishav/Code/WebDev/RealTimeChatApp/frontend/vercel.json) rewrite configurations, directing all sub-paths back to `index.html` on the server-side, preventing 404 errors on browser page reloads.*

---

## 📚 REST API Reference

All requests expect JSON payload. Protected endpoints require: `Authorization: Bearer <JWT_TOKEN>`.

### Authentication Endpoints

#### `POST /api/auth/register` (Public)
Creates a user account and returns credentials with session token.
```json
// Request Body
{
  "username": "alex_johnson",
  "email": "alex@example.com",
  "password": "securepassword123"
}
// Response (201 Created)
{
  "_id": "603f7a8c51d6c26884ab529e",
  "username": "alex_johnson",
  "email": "alex@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### `POST /api/auth/login` (Public)
Authenticates a user and returns their session details.
```json
// Request Body
{
  "email": "alex@example.com",
  "password": "securepassword123"
}
// Response (200 OK)
{
  "_id": "603f7a8c51d6c26884ab529e",
  "username": "alex_johnson",
  "email": "alex@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Room Endpoints

#### `GET /api/rooms` (Protected)
Retrieves rooms (Group Channels and Direct Messaging rooms) the requesting user is enrolled in.
*   **Response (200 OK)**: Returns array of room objects populated with members.

#### `POST /api/rooms` (Protected)
Creates or resolves a Group Chat or Direct Message (DM) room.
```json
// Request Body (Group Room)
{
  "name": "Design Team",
  "type": "group"
}
// Request Body (Direct Message Room)
{
  "type": "dm",
  "recipientId": "603f7b9c51d6c26884ab52a0"
}
```

---

### Message & User Search Endpoints

#### `GET /api/messages/:roomId` (Protected)
Fetches historical messages for the selected room ID.
*   **Response (200 OK)**: Returns array of messages, including sender profiles.

#### `GET /api/users?search=query` (Protected)
Searches users in the database by username or email. Used to initiate direct messages.
*   **Response (200 OK)**: Returns matching user object array.

---

## ⚡ WebSockets (Socket.io) Event Reference

All socket handshakes require JWT authentication payload: `{ auth: { token: "Bearer <token>" } }`.

### Client-to-Server Events
*   `joinRoom` (`{ roomId: string }`): Joins socket channel.
*   `leaveRoom` (`{ roomId: string }`): Leaves socket channel.
*   `chatMessage` (`{ roomId: string, text: string }`): Broadcasts group message.
*   `privateMessage` (`{ recipientId: string, roomId: string, text: string }`): Sends DM.
*   `typing` (`{ roomId: string }`): Triggers typing indicator.
*   `stopTyping` (`{ roomId: string }`): Stops typing indicator.

### Server-to-Client Events
*   `onlineUsers` (`Array<User>`): Initial online list on connect.
*   `user_status` (`{ userId, isOnline, lastSeen }`): Global presence status.
*   `chatMessage` (`Message`): Emits new group message.
*   `privateMessage` (`Message`): Emits new DM message.
*   `typing` (`{ roomId, userId, username }`): Appends typing banner.
*   `stopTyping` (`{ roomId, userId, username }`): Disposes typing banner.

---

## 📸 Project Interface Specifications

The design adopts features from Slack and Discord:

*   **Obsidian Dark Palette**: High-contrast, easy-on-the-eyes workspace styling (`#090d16` workspace backgrounds, `#111520` sidebar).
*   **Discord-Style Sidebar**: User profile badge at the bottom with setting switches, grouped chats, and live status toggles.
*   **Unread Indicators**: Vibrant cyan unread counts alongside rooms.
*   **WhatsApp Bubbles**: Highly curved message bubbles (`18px`) with double checkmark delivery signs.
*   **Slack Typing Banner**: Animated bouncing status text showing who is actively typing.
