# S-DevWorks | Standard Development Works

**Building Digital Experiences. Developing Reliable Solutions.**

S-DevWorks is a development studio focused on creating modern websites, web applications, mobile applications, and custom business software.

Our goal is to combine thoughtful design, practical functionality, and reliable technology to build digital solutions that help businesses and individuals grow.

---

## About the Project

This repository contains the source code for the official S-DevWorks website and its administrative management system.

The platform is designed to showcase our services, projects, team, and development capabilities while providing a dedicated admin dashboard for managing website content.

## Features

### Public Website
- Modern and responsive user interface
- Home, About, Services, Projects, and Contact pages
- Featured project showcase
- Dynamic project portfolio
- Contact enquiry submission
- Responsive layouts for desktop, tablet, and mobile

### Admin Dashboard
- Secure administrator authentication
- Dashboard overview and statistics
- Project management
- Category management
- Team member management
- Media library
- Contact enquiry management
- Account and security settings
- System information and health monitoring

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- TypeScript

### Database
- MongoDB
- Mongoose

### Development Tools
- Git & GitHub
- Postman
- Visual Studio Code

## Project Structure

```text
S-DevWorks/
├── src/
│   ├── admin/
│   ├── components/
│   ├── layout/
│   ├── pages/
│   └── styles/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── server.ts
│
├── public/
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd S-DevWorks
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5001
```

Configure the backend environment variables separately in `backend/.env`. Refer to the backend configuration and required environment variable names.

### 4. Start the Frontend

```bash
npm run dev
```

### 5. Start the Backend

Open another terminal:

```bash
cd backend
npm install
npm run dev
```

Make sure MongoDB is configured and accessible before starting the backend.

## Development Status

S-DevWorks is actively under development.

Current development focus:
- Completing frontend integration with backend APIs
- Connecting dynamic project content
- Improving administrative functionality
- Enhancing website performance and responsiveness

## Our Vision

We believe great software is built through a balance of creativity, engineering, and attention to detail.

At S-DevWorks, we aim to turn ideas into meaningful digital products through reliable development and thoughtful execution.

---

**S-DevWorks — Standard Development Works**

*Designing. Developing. Delivering.*