# Workflow SaaS Frontend

A modern Vue 3 frontend application for the Workflow SaaS platform, built with TypeScript, Tailwind CSS, and Laravel integration.

## Features

- 🚀 **Vue 3** with Composition API
- 💪 **TypeScript** for type safety
- 🎨 **Tailwind CSS** for styling
- 🗂️ **Pinia** for state management
- 🛣️ **Vue Router** with guards
- 🔐 **Authentication** (Email + OAuth)
- 📱 **Responsive Design**
- ⚡ **Vite** for fast development

## Tech Stack

- **Frontend**: Vue 3, TypeScript, Vite
- **Styling**: Tailwind CSS, Headless UI
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Icons**: Heroicons
- **Testing**: Vitest
- **Linting**: ESLint, Prettier

## Quick Start

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your Laravel backend URL
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**: http://localhost:5173

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── layout/         # Layout components (AppSidebar, AppHeader)
│   ├── workflows/      # Workflow-specific components
│   └── tokens/         # Token management components
├── stores/             # Pinia stores
│   ├── auth.ts        # Authentication state
│   ├── workflows.ts   # Workflow management
│   └── tokens.ts      # API tokens
├── services/          # API services
│   ├── api.ts        # Base axios configuration
│   ├── auth.ts       # Authentication API
│   └── workflows.ts  # Workflow API
├── views/            # Page components
├── router/           # Vue Router configuration
├── types/           # TypeScript type definitions
└── assets/         # Static assets and styles
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test:unit` - Run unit tests
- `npm run lint` - Lint code
- `npm run format` - Format code

## Authentication Flow

1. **Login Page**: Email/password + OAuth (Google, GitHub)
2. **Registration**: Full name, email, password
3. **OAuth Callback**: Handles OAuth provider responses
4. **Token Management**: JWT tokens stored in localStorage
5. **Route Guards**: Protect authenticated routes

## API Integration

The frontend integrates with Laravel Sanctum for authentication:

- **Base URL**: http://localhost:8000/api
- **Authentication**: Bearer tokens
- **CSRF Protection**: Automatic cookie handling
- **Error Handling**: Centralized error management

## Features Overview

### Dashboard
- Workflow statistics
- Recent activity
- Quick actions

### Workflows
- CRUD operations
- Status management
- Execution controls
- Run history

### API Tokens
- Personal access tokens
- Usage analytics  
- Permission management
- Security controls

## Environment Variables

```bash
VITE_API_URL=http://localhost:8000/api
```

## Development Guidelines

### Component Structure
- Use Composition API with `<script setup>`
- TypeScript for all components
- Props/emits with proper typing
- Reactive refs and computed properties

### State Management
- Pinia stores for global state
- Composables for reusable logic
- Proper error handling

### Styling
- Tailwind CSS utility classes
- Responsive design principles
- Consistent design system

## Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Upload dist/ folder** to your web server

3. **Configure web server** for SPA routing

## Browser Support

- Chrome (latest)
- Firefox (latest)  
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation as needed
4. Use TypeScript properly

## Laravel Backend Integration

This frontend is designed to work with the Laravel 12 backend:

- **Sanctum Authentication**: Token-based auth
- **API Routes**: RESTful endpoints
- **CORS**: Configured for localhost development
- **Rate Limiting**: Handled automatically

Make sure your Laravel backend is running on `http://localhost:8000` for local development.