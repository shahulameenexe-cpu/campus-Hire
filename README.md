# CampusHire (Progressive Web App)

Mini project - Shahul Ameen, 24BCA894. Internship and entry-level job portal for Computer Science students.
Frontend: HTML, CSS, JavaScript (no framework). Backend: Node.js, Express, MongoDB (Mongoose), bcryptjs, JWT, dotenv, Nodemailer + Ethereal.

## Run it

1. Backend
   ```
   cd backend
   npm install
   cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET
   npm run seed              # loads the 8 sample openings (optional, the frontend has its own copy)
   npm start                 # http://localhost:5000
   ```
2. Frontend: open the project root with VS Code Live Server (http://127.0.0.1:5500).
   The service worker and the install option need http://localhost or https, so do not open the files with file://.
   If your backend is not on port 5000, set `window.CAMPUSHIRE_API` before `js/shared.js` loads.

## Structure (Table 4.1)

| Path | Contents |
| --- | --- |
| `/` | index, signup, login, job-details, saved, about, contact, privacy pages, offline.html, manifest.webmanifest, sw.js |
| `css/style.css`, `js/` | styles; data, shared, main, auth, job-details, saved, contact scripts |
| `backend/` | server.js, models/ (User, Job), routes/ (auth, users, jobs), middleware/auth.js, utils/ (email, matcher) |

## REST API (Table 3.2)

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET / PUT | /api/users/me | Student (JWT) |
| GET | /api/jobs, /api/jobs/:id | Public |
| GET | /api/jobs/matches | Student (JWT) |

## Notes

- Matching weights (Table 4.2): skills 50, interests 20, job type 15, location/remote 10, education 5. Demonstration values.
- Openings are sample data. Apply shows a confirmation only. Match emails go to Ethereal (preview link), never a real inbox.
- Saved roles live in the browser's localStorage. The login token is also kept there.
- Sign-up collects name, graduation year, email, password and skills. The User schema also holds qualification, experience, resume, and optional interests, preferredType and preferredLocation, which feed the matcher.
