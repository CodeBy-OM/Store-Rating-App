# StoreRate - FullStack Intern Coding Challenge

A full-stack web application for store ratings with role-based access control.

## Tech Stack
- **Backend:** Node.js + Express.js
- **Database:** MySQL
- **Frontend:** React.js

## User Roles
| Role | Capabilities |
|------|-------------|
| System Administrator | Manage users & stores, view dashboard stats |
| Normal User | Browse stores, submit/update ratings |
| Store Owner | View their store's ratings and average score |

---

## Prerequisites
- Node.js v18+
- MySQL 8.0+
- npm

---

## Database Setup

1. Open MySQL and run:
```sql
source /path/to/backend/config/schema.sql
```
Or manually:
```sql
CREATE DATABASE store_rating_db;
```
Then run the full `schema.sql` file.

**Default Admin credentials:**
- Email: `admin@storerating.com`
- Password: `password` (plain - bcrypt hash in schema is for "password", update via app after login)

> ⚠️ Change the admin password immediately after first login.

---

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
npm run dev    # Development with nodemon
# OR
npm start      # Production
```

The API runs on `http://localhost:5000`

### Environment Variables (`.env`)
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=store_rating_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:3000
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app runs on `http://localhost:3000`

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/password` | Authenticated |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/users` | Admin |
| POST | `/api/admin/users` | Admin |
| GET | `/api/admin/users/:id` | Admin |
| GET | `/api/admin/stores` | Admin |
| POST | `/api/admin/stores` | Admin |

### Stores (User)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/stores` | Normal User |
| POST | `/api/stores/:id/rating` | Normal User |
| GET | `/api/stores/owner/dashboard` | Store Owner |

---

## Form Validations
- **Name:** 20–60 characters
- **Email:** Standard email format
- **Password:** 8–16 chars, ≥1 uppercase, ≥1 special character
- **Address:** Max 400 characters

---

## Features
- ✅ JWT-based authentication
- ✅ Role-based access control (Admin / User / Owner)
- ✅ User registration with validation
- ✅ Admin dashboard with stats
- ✅ Store listing with search/filter
- ✅ Rating submission and modification (1–5 stars)
- ✅ Sortable tables (asc/desc) for all listings
- ✅ Store owner dashboard with rater list
- ✅ Password update for all users
- ✅ Responsive dark-themed UI

---

## Project Structure
```
store-rating-app/
├── backend/
│   ├── config/
│   │   ├── db.js           # MySQL pool connection
│   │   └── schema.sql      # Database schema + seed
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   └── storeController.js
│   ├── middleware/
│   │   ├── auth.js         # JWT authenticate + authorize
│   │   └── validate.js     # express-validator rules
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   └── stores.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Layout.js       # Sidebar + outlet
        │   ├── StarRating.js   # Interactive star widget
        │   └── SortableTable.js
        ├── context/
        │   └── AuthContext.js  # Auth state management
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── admin/          # Dashboard, Users, Stores, AddUser, AddStore
        │   ├── user/           # Stores, Password
        │   └── owner/          # Dashboard, Password
        ├── utils/
        │   ├── api.js          # Axios instance with interceptors
        │   └── validators.js   # Client-side validation helpers
        ├── App.js              # Routes + ProtectedRoute
        ├── index.css           # Design system + global styles
        └── index.js
```
