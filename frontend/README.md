# CERA Attendance Frontend

Frontend for the CERA attendance system. This app is used by employees and admins to sign in, record attendance, review monthly records, and manage users and office locations.

## Features

- Employee login with token-based session storage
- Punch in and punch out flow
- Browser geolocation capture
- Selfie capture during attendance submission
- Monthly attendance report view
- Admin-only user management
- Admin-only office location management
- Team attendance summary for managers and admins
- Responsive UI built with Vuetify

## Tech Stack

- Vue 3
- Vite
- Vuetify 3
- Vue Router 4
- Vuex 4
- Material Design Icons

## Project Structure

```text
src/
|-- App.vue
|-- main.js
|-- router/
|   `-- index.js
|-- store/
|   |-- index.js
|   `-- modules/
|       `-- app.js
`-- views/
    |-- Login.vue
    |-- PunchInOut.vue
    |-- MonthlyAttendance.vue
    |-- AdminPanel.vue
    `-- NotFound.vue
```

## Routes

- `/` - Login screen
- `/punch` - Daily punch in and punch out
- `/attendance` - Monthly attendance records
- `/admin` - Admin panel for users, locations, and team attendance

## Backend Integration

The frontend talks to a deployed Google Apps Script web app through `api-utils.js`.

Before running in a new environment, confirm the `API_BASE_URL` in `api-utils.js` points to the correct deployed backend URL.

## Local Development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Deployment

This frontend is configured for Vercel:

- Build command: `npm run build`
- Output directory: `dist`
- SPA rewrite rule in `vercel.json` sends all routes to `index.html`

## Notes

- Authentication state is stored in `localStorage`
- Route guards block unauthenticated users from protected pages
- Admin access is enforced in the router using the role saved after login
- Attendance actions depend on browser permissions for location and camera access
