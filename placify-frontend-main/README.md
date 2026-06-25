# Placify Frontend

A modern React-based web application that helps job seekers optimize their resumes, prepare for interviews, analyze salaries, and manage job opportunities through intelligent email integration and AI-powered features.

## Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Features](#features)
- [Pages & Components](#pages--components)
- [Authentication](#authentication)
- [API Integration](#api-integration)
- [Styling](#styling)
- [Development](#development)
- [Deployment](#deployment)

## Overview

Placify Frontend is a comprehensive React application that provides:

- **User Authentication**: Secure login/signup with email verification
- **Resume Optimization**: Upload and analyze resumes with ATS scoring
- **Job Management**: View and manage job opportunities from emails
- **Company Research**: Explore company insights and interview processes
- **Salary Analysis**: Compare and analyze salary data
- **Interview Preparation**: Access interview questions and preparation materials
- **AI Chatbot**: Get career guidance from an AI assistant
- **Email Integration**: Connect Gmail/Outlook and auto-parse job emails
- **Admin Dashboard**: Manage users and system configuration
- **User Profile**: Manage personal information and preferences

## Technology Stack

- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.8
- **Routing**: React Router DOM 6.20.0
- **HTTP Client**: Axios 1.6.2
- **State Management**: React Context API
- **Styling**: CSS (component-scoped)
- **Package Manager**: npm

## Project Structure

```
frontend/
├── src/
│   ├── pages/                   # Page components (13 pages)
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── VerifyEmail.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── ResetPassword.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Profile.jsx
│   │   ├── ResumeOptimizer.jsx
│   │   ├── CompanyInsights.jsx
│   │   ├── SalaryAnalyzer.jsx
│   │   ├── InterviewPrep.jsx
│   │   ├── AIChatbot.jsx
│   │   ├── EmailInbox.jsx
│   │   ├── EmailDetail.jsx
│   │   └── AdminPanel.jsx
│   │
│   ├── components/              # Reusable components
│   │   ├── Layout.jsx           # Main layout wrapper
│   │   ├── Navigation.jsx       # Navigation bar
│   │   ├── Sidebar.jsx          # Sidebar menu
│   │   ├── ProtectedRoute.jsx   # Route protection
│   │   └── ...other components
│   │
│   ├── context/                 # Context API
│   │   └── AuthContext.jsx      # Authentication context
│   │
│   ├── styles/                  # Global styles
│   │   ├── index.css
│   │   └── variables.css
│   │
│   ├── utils/                   # Utility functions
│   │   ├── api.js               # API client setup
│   │   ├── constants.js         # Constants
│   │   └── helpers.js           # Helper functions
│   │
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.html               # HTML template
│
├── public/                      # Static assets
│   ├── images/
│   ├── icons/
│   └── ...
│
├── package.json                 # Dependencies
├── vite.config.js               # Vite configuration
└── .env.example                 # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js 16.0 or higher
- npm 8.0 or higher
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   Create `.env` in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:8081/api
   VITE_APP_NAME=Placify
   VITE_APP_VERSION=1.0.0
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`

## Configuration

### Environment Variables

Create `.env` file with the following variables:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8081/api

# App Configuration
VITE_APP_NAME=Placify
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_CHATBOT=true
VITE_ENABLE_EMAIL_SYNC=true
VITE_ENABLE_ADMIN_PANEL=true

# OAuth Configuration (if needed)
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_MICROSOFT_CLIENT_ID=your_microsoft_client_id
```

### API Configuration

The API client is configured in `src/utils/api.js`:

```javascript
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401/403 responses
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Auto-logout on token expiry
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

## Features

### 1. Authentication

**User Registration**
- Email and password signup
- Email verification with OTP
- Password strength validation
- Terms and conditions acceptance

**User Login**
- Email/username and password login
- JWT token-based authentication
- Remember me functionality
- Auto-logout on token expiration

**Password Recovery**
- Forgot password with email
- OTP-based password reset
- Secure token validation

**Session Management**
- JWT token stored in localStorage
- Automatic token refresh
- Global 401/403 interceptor for auto-logout

### 2. Resume Optimizer

**Resume Upload**
- PDF file upload
- File validation (size, format)
- Progress indication

**ATS Analysis**
- ATS score calculation
- Keyword matching analysis
- Technical skills evaluation
- Experience level assessment

**Optimization Recommendations**
- Suggested improvements
- Keyword suggestions
- Format recommendations
- Action verb suggestions

**Resume Management**
- View uploaded resumes
- Delete resumes
- Download resumes
- View analysis history

### 3. Email Integration

**OAuth Connection**
- Connect Gmail account
- Connect Outlook account
- Secure token storage
- Account management

**Email Inbox**
- View all emails
- Filter by source (LinkedIn, Naukri, Indeed, etc.)
- Mark as read/unread
- Search functionality
- Pagination

**Job Parsing**
- Automatic job extraction from emails
- Job title, company, salary display
- Location and experience requirements
- Skills and apply link
- Work mode detection

**Email Details**
- Full email content view
- Sender information
- Parsed job details
- Apply link
- Email metadata

### 4. Company Insights

**Company Search**
- Search companies by name
- Filter by industry
- Sort by rating

**Company Details**
- Company ratings and reviews
- Interview process information
- Required skills and tech stack
- Salary ranges by role
- Work culture information
- Hiring difficulty level

**Interview Tips**
- Company-specific interview tips
- Common questions
- Preparation materials
- Success stories

### 5. Salary Analyzer

**Salary Data**
- View salary ranges by role
- Compare salaries across companies
- Industry benchmarking
- Experience-based salary analysis

**Salary Breakdown**
- CTC breakdown
- Base salary
- Bonus and incentives
- Benefits analysis

**Salary Comparison**
- Compare with industry average
- Compare with company average
- Historical trends

### 6. Interview Preparation

**Interview Questions**
- Browse interview questions by role
- Filter by company
- Filter by difficulty level
- Search functionality

**Question Details**
- Full question text
- Expected answer format
- Tips and hints
- Similar questions

**Preparation Materials**
- Study guides
- Video tutorials
- Practice problems
- Mock interviews

### 7. AI Chatbot

**Chat Interface**
- Real-time messaging
- Chat history
- Clear conversation

**Chatbot Capabilities**
- Answer career questions
- Provide salary information
- Company information queries
- Resume tips
- Interview preparation

**Context Awareness**
- Remembers conversation history
- Provides personalized responses
- Suggests relevant topics

### 8. User Profile

**Profile Management**
- View personal information
- Edit profile details
- Update profile picture
- Change password

**Account Settings**
- Email preferences
- Notification settings
- Privacy settings
- Account security

### 9. Admin Dashboard

**User Management**
- View all users
- Search and filter users
- Update user roles
- Toggle user status
- View user details

**System Configuration**
- ATS configuration
- Email source management
- System settings
- Activity logs

**Analytics**
- User statistics
- Email sync statistics
- Job parsing statistics
- System health

## Pages & Components

### Authentication Pages

**Login Page** (`pages/Login.jsx`)
- Email/username input
- Password input
- Remember me checkbox
- Login button
- Forgot password link
- Signup link

**Signup Page** (`pages/Signup.jsx`)
- Email input
- Password input
- Confirm password input
- Full name input
- Terms acceptance
- Signup button
- Login link

**Verify Email Page** (`pages/VerifyEmail.jsx`)
- OTP input
- Resend OTP button
- Verification status

**Forgot Password Page** (`pages/ForgotPassword.jsx`)
- Email input
- Submit button
- Back to login link

**Reset Password Page** (`pages/ResetPassword.jsx`)
- OTP input
- New password input
- Confirm password input
- Reset button

### Main Pages

**Dashboard** (`pages/Dashboard.jsx`)
- Welcome message
- Quick stats
- Recent jobs
- Recent emails
- Quick actions
- Upcoming interviews

**Profile** (`pages/Profile.jsx`)
- User information form
- Profile picture upload
- Contact information
- Account settings
- Password change
- Delete account option

**Resume Optimizer** (`pages/ResumeOptimizer.jsx`)
- Resume upload area
- Resume list
- ATS score display
- Optimization recommendations
- Download resume

**Company Insights** (`pages/CompanyInsights.jsx`)
- Company search
- Company list
- Company details modal
- Rating display
- Interview tips
- Salary information

**Salary Analyzer** (`pages/SalaryAnalyzer.jsx`)
- Salary data table
- Salary comparison chart
- Filter by role/company
- Export functionality

**Interview Prep** (`pages/InterviewPrep.jsx`)
- Question list
- Filter by role/company/difficulty
- Question details modal
- Answer tips
- Mark as practiced

**AI Chatbot** (`pages/AIChatbot.jsx`)
- Chat interface
- Message input
- Chat history
- Clear conversation
- Suggested topics

**Email Inbox** (`pages/EmailInbox.jsx`)
- Email list
- Filter by source
- Search functionality
- Mark as read
- Pagination
- Email detail link

**Email Detail** (`pages/EmailDetail.jsx`)
- Full email content
- Sender information
- Parsed job details
- Apply link
- Back to inbox

**Admin Panel** (`pages/AdminPanel.jsx`)
- User management table
- User search/filter
- Role management
- User status toggle
- System configuration
- Analytics dashboard

### Layout Components

**Layout** (`components/Layout.jsx`)
- Navigation bar
- Sidebar menu
- Main content area
- Footer
- Responsive design

**Navigation** (`components/Navigation.jsx`)
- Logo
- Menu items
- User dropdown
- Logout button
- Mobile menu toggle

**Sidebar** (`components/Sidebar.jsx`)
- Navigation links
- Active link highlighting
- Collapsible menu
- User info

## Authentication

### Authentication Flow

1. **Signup**
   - User enters email, password, full name
   - Password hashed on backend
   - Verification email sent with OTP
   - User redirected to verify email page

2. **Email Verification**
   - User enters OTP from email
   - OTP validated on backend
   - User account activated
   - User redirected to login

3. **Login**
   - User enters email/username and password
   - Credentials validated
   - JWT token issued
   - Token stored in localStorage
   - User redirected to dashboard

4. **Token Management**
   - Token included in Authorization header
   - Axios interceptor adds token to requests
   - On 401 response, user auto-logged out
   - Token expiration: 24 hours

5. **Logout**
   - Token removed from localStorage
   - User redirected to login page
   - Session cleared

### Protected Routes

```javascript
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) return <LoadingSpinner />
  return user ? children : <Navigate to="/login" />
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) return <LoadingSpinner />
  const isAdmin = user?.roles?.some(role => role === 'ROLE_ADMIN')
  return isAdmin ? children : <Navigate to="/" />
}
```

## API Integration

### Authentication Endpoints

```javascript
// Login
POST /auth/login
{ username, password }

// Signup
POST /auth/signup
{ email, password, fullName }

// Verify Email
POST /auth/verify-email
{ email, otp }

// Forgot Password
POST /auth/forgot-password
{ email }

// Reset Password
POST /auth/reset-password
{ email, otp, newPassword }
```

### Resume Endpoints

```javascript
// Upload Resume
POST /resume/upload
FormData: { file }

// Get Resumes
GET /resume/user/{userId}

// Get Resume Details
GET /resume/{id}

// Delete Resume
DELETE /resume/{id}
```

### Email Endpoints

```javascript
// Get OAuth URL
GET /email/oauth/url?provider=gmail

// Get Connected Accounts
GET /email/oauth/accounts

// Get Emails
GET /email/messages?page=0&size=20

// Get Email Details
GET /email/messages/{messageId}

// Mark as Read
PUT /email/messages/{messageId}/read

// Sync Emails
POST /email/messages/sync/{accountId}
```

### Job Endpoints

```javascript
// Get Parsed Jobs
GET /parsed-jobs?page=0&size=20

// Get Job Details
GET /parsed-jobs/{id}

// Delete Job
DELETE /parsed-jobs/{id}
```

### Company Endpoints

```javascript
// Get Companies
GET /company?page=0&size=20

// Get Company Details
GET /company/{id}

// Search Companies
GET /company/search?q=query
```

### Salary Endpoints

```javascript
// Get Salary Data
GET /salary?role=&company=

// Get Salary Details
GET /salary/{id}
```

### Interview Endpoints

```javascript
// Get Interview Questions
GET /interview/questions?role=&difficulty=

// Get Question Details
GET /interview/questions/{id}
```

### Chatbot Endpoints

```javascript
// Send Message
POST /chatbot/message
{ message, context }

// Get Chat History
GET /chatbot/history
```

## Styling

### CSS Structure

- **Global Styles**: `src/styles/index.css`
- **CSS Variables**: `src/styles/variables.css`
- **Component Styles**: Scoped CSS files in component directories

### CSS Variables

```css
:root {
  /* Colors */
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  --success-color: #28a745;
  --danger-color: #dc3545;
  --warning-color: #ffc107;
  --info-color: #17a2b8;
  
  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* Typography */
  --font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;
  --font-size-xl: 1.5rem;
  
  /* Borders */
  --border-radius: 0.25rem;
  --border-color: #dee2e6;
  
  /* Shadows */
  --box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}
```

### Responsive Design

- Mobile-first approach
- Breakpoints:
  - Mobile: < 576px
  - Tablet: 576px - 768px
  - Desktop: 768px - 992px
  - Large: > 992px

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Format code
npm run format
```

### Development Workflow

1. Create feature branch
2. Make changes
3. Test in development server
4. Commit changes
5. Push to repository
6. Create pull request

### Debugging

**Browser DevTools**
- React DevTools extension
- Redux DevTools (if using Redux)
- Network tab for API calls
- Console for errors

**Logging**
```javascript
console.log('Debug message:', data)
console.error('Error:', error)
console.warn('Warning:', warning)
```

### Common Issues

**Issue**: API calls failing with CORS error
- **Solution**: Ensure backend CORS is configured for frontend URL

**Issue**: Token not persisting after refresh
- **Solution**: Check localStorage is enabled and token is being saved

**Issue**: Components not re-rendering
- **Solution**: Ensure state updates are immutable and context is properly used

**Issue**: Images not loading
- **Solution**: Verify image paths are correct and public folder is configured

## Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Drag and drop dist folder to Netlify
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

### Environment Variables for Production

```env
VITE_API_BASE_URL=https://api.placify.com
VITE_APP_NAME=Placify
VITE_APP_VERSION=1.0.0
```

### Performance Optimization

- Code splitting with React.lazy()
- Image optimization
- CSS minification
- JavaScript minification
- Gzip compression
- Caching strategies

## Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

Proprietary - Placify Platform

## Support

For issues and questions, contact the development team.
