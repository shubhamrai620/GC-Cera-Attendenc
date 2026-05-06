# Vue.js Boilerplate with Vuetify, Vuex, and Vue Router

A comprehensive Vue.js 3 boilerplate project featuring Vuetify for UI components, Vuex for state management, and Vue Router for routing.

## 🚀 Features

- **Vue 3** - Latest Vue.js with Composition API support
- **Vuetify 3** - Material Design component framework
- **Vuex 4** - Centralized state management
- **Vue Router 4** - Client-side routing with navigation guards
- **Vite** - Fast build tool and development server
- **Dark Mode** - Built-in theme switching
- **Authentication** - Mock authentication system with route protection
- **Responsive Design** - Mobile-first approach

## 📁 Project Structure

```
src/
├── components/          # Reusable Vue components
├── router/              # Vue Router configuration
│   └── index.js
├── store/               # Vuex store with modules
│   ├── index.js
│   └── modules/
│       ├── auth.js      # Authentication state
│       └── app.js       # App-wide state
├── views/               # Page components
│   ├── Home.vue
│   ├── About.vue
│   ├── Dashboard.vue
│   └── NotFound.vue
├── App.vue              # Root component
└── main.js              # Application entry point
```

## 🛠️ Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## 🏃‍♂️ Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📦 Build for Production

Build the application for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## 🔧 Configuration

### Vuetify Configuration
Vuetify is configured in `src/main.js` with:
- Material Design Icons
- Auto-import of components
- Theme support (light/dark)

### Router Configuration
Router is configured in `src/router/index.js` with:
- Route definitions
- Navigation guards for protected routes
- 404 error handling

### Store Configuration
Vuex store is configured with modules:
- `auth` - Authentication state and actions
- `app` - App-wide state (drawer, theme, loading, notifications)

## 🎨 Available Pages

- **Home** (`/`) - Welcome page with feature showcase
- **About** (`/about`) - Project information and timeline
- **Dashboard** (`/dashboard`) - Protected dashboard with statistics
- **404** - Custom not found page

## 🔐 Authentication

The boilerplate includes a mock authentication system:
- Login/logout functionality
- Protected routes (Dashboard requires authentication)
- Persistent session using localStorage
- Navigation guards

## 🌙 Dark Mode

Toggle between light and dark themes using the theme switcher in the app bar.

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices

## 🎯 Key Features Demonstrated

### State Management
- User authentication state
- App-wide settings (drawer, theme)
- Loading states and notifications

### Routing
- Navigation guards
- Route protection
- Lazy loading for components

### UI Components
- Navigation drawer
- App bar with actions
- Cards and lists
- Forms and buttons
- Notifications (snackbar)
- Loading overlays

## 📚 Technologies Used

- Vue 3.4.0
- Vuetify 3.4.0
- Vuex 4.1.0
- Vue Router 4.2.0
- Vite 5.0.0
- Material Design Icons 7.3.0

## 🤝 Contributing

Feel free to use this boilerplate as a starting point for your Vue.js projects!

## 📄 License

MIT License
