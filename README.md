# Campus Lost and Found Portal

A beginner-friendly full-stack project for the Sai University Web Technology and Internet Programming individual assessment.

## Features

- Responsive home page with recently reported lost and found items
- Student registration, login and logout
- Password hashing with bcryptjs and JWT authentication
- Create, view, update and delete item reports
- Search by keyword and filter by category, campus location and lost/found type
- Custom feature: sort listings by newest or oldest item date
- Submit claims and review claims received for your own listings
- User dashboard and admin statistics endpoint
- MongoDB persistent storage
- Postman collection with 10 API requests

## Technology stack

HTML5, CSS3, JavaScript ES6+, Node.js, Express.js, MongoDB, Mongoose, Postman, Git and GitHub.

## Requirements

Install Node.js (LTS), VS Code, a MongoDB Atlas account (or local MongoDB), and Postman.

## Run locally

1. Extract the ZIP and open this folder in VS Code.
2. Open the terminal in this folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env`.
5. Add your MongoDB connection string and a private JWT secret in `.env`.
6. Make sure your MongoDB Atlas Network Access and database user are configured.
7. Create the admin account and 10 sample item records:

   ```bash
   npm run seed
   ```

8. Start the server:

   ```bash
   npm run dev
   ```

9. Open `http://localhost:3000`.

The sample student login created by the seed script is:
- Email: `sample.student@campus.edu`
- Password: `Student123`

The admin email/password are the values configured in `.env` as `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change the example admin password before using the project.

## Environment variables

| Variable | Purpose |
|---|---|
| PORT | Server port; hosting providers usually set this automatically |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign login tokens |
| ADMIN_NAME | Seed admin display name |
| ADMIN_EMAIL | Seed admin email |
| ADMIN_PASSWORD | Seed admin password |

Never upload `.env` to GitHub. The `.gitignore` file excludes it.

## Main API routes

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | API health check | Public |
| POST | `/api/auth/register` | Register student | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Current user | Login |
| GET | `/api/items` | Search/filter/sort items | Public |
| GET | `/api/items/:id` | Get one item | Public |
| POST | `/api/items` | Create report | Login |
| PUT | `/api/items/:id` | Update own report | Owner/Admin |
| DELETE | `/api/items/:id` | Delete own report | Owner/Admin |
| GET | `/api/items/user/mine` | Own reports | Login |
| POST | `/api/claims` | Submit claim | Login |
| GET | `/api/claims/mine` | My claims | Login |
| GET | `/api/claims/received` | Claims on my items | Login |
| PATCH | `/api/claims/:id/status` | Approve/reject claim | Item owner/Admin |
| GET | `/api/admin/dashboard` | Basic statistics | Admin |
| GET | `/api/admin/items` | All item reports | Admin |
| GET | `/api/admin/claims` | All claims | Admin |

For protected routes, add this request header:

`Authorization: Bearer YOUR_LOGIN_TOKEN`

## Postman testing

1. Open Postman.
2. Import `postman/Campus-Lost-Found.postman_collection.json`.
3. Select the collection and check its variables (`baseUrl`, `userToken`, `itemId`).
4. Run requests in order. Register/login requests save the token; create-item saves the item ID.
5. The claim test can return 400 if the signed-in student owns the seeded item; use a second student account to test a successful claim against another user's item.
6. Capture screenshots of actual responses and the Postman test results for your report.

Do not write that a test passed in the report until you have run it and checked the result.

## Deployment

Deploy this Node application to a Node.js-compatible hosting service approved by your instructor. Set the environment variables in the hosting dashboard (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`). The start command is `npm start`. After deployment, test `/api/health` and the main application URL.

## GitHub

```bash
git init
git add .
git commit -m "Initial Campus Lost and Found Portal"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Do not commit `.env`, database passwords, JWT secrets, or private student data.

## Important project notes

- The optional item image is currently accepted as an image URL. It does not upload image files to a storage service.
- The admin dashboard currently provides summary statistics and admin API endpoints. The seeded admin account is used to access those endpoints.
- The project is a working starter implementation, but you must run it with your own database, verify all routes, improve any parts required by your instructor, and understand the code for the individual viva.
- Add your own screenshots, actual Postman evidence, deployment URL, and GitHub URL to the final report. These cannot be truthfully generated before you run and deploy your own application.
