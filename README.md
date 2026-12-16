# GetFly Technologies – Personal To-Do Web Application

A full-stack, multi-user Personal To-Do Web Application built for the **GetFly Technologies Internship Development Assignment (December 2026)**. Every user registers their own private workspace with JWT authentication, bcrypt password hashing, and strict backend ownership verification so users can only access and manage their own tasks.

---

## 1. Project Overview

The GetFly Personal To-Do Application enables users to securely register, sign in, organize personal tasks with priorities and due dates/times, track real-time task statistics on a SaaS-style dashboard, and manage their profile and password.

Key architectural principles:
- **Zero cross-user data leakage**: Every task query and mutation is scoped and verified against `req.user._id` from the verified JWT token.
- **No admin roles, no task sharing, no task assignment**: Strictly private personal task management.

---

## 2. Main Features

### Authentication & Account Security
- User registration with Full Name, Email, Password, and Confirm Password validation
- Unique email enforcement (`409 Conflict` on duplicates)
- Secure password hashing with `bcryptjs`
- JWT authentication (`7d` expiry) with protected frontend routes and backend middleware
- Profile management: view account details, update full name, and change password (requires current password verification)

### Task Management
- Create, view, edit, and delete tasks
- Mark tasks as **Completed** or reopen them back to **Pending**
- Task fields: Title (required), Description, Priority (`Low`, `Medium`, `High`), Due Date, Due Time, Status (`Pending` / `Completed`), Created At
- Confirmation modal before deleting tasks
- Toast notifications and inline form error handling

### Dashboard & Filtering
- Real-time statistics computed exclusively from the logged-in user's tasks:
  - **Total Tasks**, **Pending Tasks**, **Completed Tasks**, **Overdue Tasks**, **Upcoming Tasks**
- Dedicated views in the sidebar: **Dashboard**, **My Tasks**, **Upcoming Tasks**, **Completed Tasks**, **Profile**
- Search tasks by title, filter by priority or status, quick-filter tabs (All, Pending, Completed, Overdue, Upcoming), and sort by due date or priority
- Clear visual indicators for overdue tasks

---

## 3. Technologies Used

- **Frontend**: React.js, Vite, JavaScript, CSS3, React Router DOM, Axios, Lucide React
- **Backend**: Node.js, Express.js, REST APIs, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database**: MongoDB, Mongoose

---

## 4. Project Folder Structure

```text
GetFLy TO-DO/
├── Backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskModal.jsx
│   │   │   ├── TaskWorkspace.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   └── useTasks.js
│   │   ├── pages/
│   │   │   ├── CompletedTasks.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyTasks.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   └── UpcomingTasks.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── utils/
│   │   │   └── taskHelpers.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 5. Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm
- MongoDB (local MongoDB Community Server or a free MongoDB Atlas cluster)

---

## 6. Backend Setup

```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm run dev
```

The backend API server runs on `http://localhost:5000`.

---

## 7. Frontend Setup

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```

The frontend dev server runs on `http://localhost:5173`.

---

## 8. MongoDB Configuration

### Option A: MongoDB Atlas (Recommended)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a cluster and a database user with read/write permissions.
3. Whitelist your IP address (`0.0.0.0/0` for development).
4. Copy the connection string and set `MONGODB_URI` in `Backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/getfly_todo?retryWrites=true&w=majority
   ```

### Option B: Local MongoDB
```env
MONGODB_URI=mongodb://127.0.0.1:27017/getfly_todo
```

---

## 9. Environment Variables

### `Backend/.env.example`
| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_strong_secret` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |
| `NODE_ENV` | Runtime environment | `development` |

### `Frontend/.env.example`
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api` |

---

## 10. API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`, `confirmPassword`)
- `POST /api/auth/login` — Log in and receive a JWT (`email`, `password`)
- `GET /api/auth/me` — Get current authenticated user *(Protected)*

### Tasks (`/api/tasks`) — *All routes Protected & Owner-Verified*
- `POST /api/tasks` — Create a task (`title`, `description`, `priority`, `dueDate`, `dueTime`)
- `GET /api/tasks` — List authenticated user's tasks & statistics (supports `search`, `priority`, `status`, `filter`, `sort`)
- `GET /api/tasks/:id` — Get a single task by ID
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/complete` — Toggle or set task completion status
- `DELETE /api/tasks/:id` — Delete a task

### Profile (`/api/users`) — *All routes Protected*
- `GET /api/users/profile` — Get user profile
- `PUT /api/users/profile` — Update user's full name
- `PUT /api/users/change-password` — Change password (`currentPassword`, `newPassword`, `confirmNewPassword`)

---

## 11. Authentication & Security Explanation

1. **Password Hashing**: Passwords are salted and hashed using `bcryptjs` in the Mongoose `User` pre-save hook (`select: false` ensures password hashes are never returned in queries).
2. **JWT Middleware (`protect`)**: Extracts the `Authorization: Bearer <token>` header, verifies the signature with `JWT_SECRET`, and attaches the authenticated user to `req.user`.
3. **Strict Ownership Verification**:
   - On `POST /api/tasks`, `userId` is always set to `req.user._id` on the server—any `userId` supplied by the client is ignored.
   - On `GET /api/tasks`, queries always filter by `{ userId: req.user._id }`.
   - On `GET/PUT/PATCH/DELETE /api/tasks/:id`, the backend verifies `task.userId.toString() === req.user._id.toString()` and returns `403 Forbidden` if another user attempts access.

---

## 12. Screenshots

> Add screenshots of your running application here before submitting:
> - Login & Registration Pages
> - Dashboard with Task Statistics
> - Create/Edit Task Modal
> - Profile & Change Password Page
