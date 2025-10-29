# 🎓 Industry Relations Portal - National Engineering College

A comprehensive web application for managing industry relations activities including internships, hackathons, industry visits, and faculty-student interactions at National Engineering College.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [User Roles](#user-roles)
- [Contributing](#contributing)
- [License](#license)

## 🌟 Overview

The **Center of Industry Relationship Portal** is a full-stack MERN application designed to streamline and manage all industry-related activities within an educational institution. The platform facilitates seamless communication and workflow management between students, faculty, HODs, and the Industry Relations (IR) department.

### Key Highlights

- **Multi-role Authentication System** - Separate dashboards for Students, Faculty, HOD, and IR
- **Application Management** - Handle internships, hackathons, industry visits, and knowledge-sharing programs
- **Report Submission System** - Students can submit final reports with contact person details
- **Approval Workflow** - Multi-level approval system (Tutor → HOD → IR)
- **Ward Management** - Faculty can manage their assigned students (wards)
- **Analytics Dashboard** - Comprehensive reports with filters and export capabilities
- **Mobile Responsive** - Fully responsive design for all devices

## ✨ Features

### For Students 👨‍🎓
- Apply for internships with detailed application forms
- Submit hackathon participation details
- Upload final reports with contact person information
- Track application status in real-time
- View approval remarks from faculty and HOD
- Access dashboard with application history

### For Faculty 👨‍🏫
- Manage ward students (assigned students)
- Approve/reject student applications
- View department-wise reports
- Submit faculty applications (Industry Visit, Industry Know How)
- Access analytics filtered by ward and department
- Mobile-responsive navigation

### For HOD 👔
- Department-wide application oversight
- Approve/reject applications from all students
- View comprehensive reports with domain analytics
- Monitor faculty and student activities
- Export reports to Excel/PDF
- Access domain breakdown statistics

### For IR (Industry Relations) 🏢
- College-wide oversight and analytics
- Final approval authority for all applications
- Generate comprehensive reports across all departments
- Export analytics data
- Monitor all department activities
- Access unique student statistics

## 🛠️ Tech Stack

### Frontend
- **React** 19.1.1 - UI library
- **React Router DOM** 7.8.2 - Routing
- **Tailwind CSS** 3.4.17 - Styling framework
- **Axios** 1.11.0 - HTTP client
- **SweetAlert2** 11.23.0 - Beautiful alerts
- **Lucide React** 0.542.0 - Icon library

### Backend
- **Node.js** with **Express** 5.1.0 - Server framework
- **MySQL** 9.0.1 - Database
- **MySQL2** 3.14.4 - Database driver
- **JWT** 9.0.2 - Authentication
- **Bcrypt** 6.0.0 - Password hashing
- **Multer** 2.0.2 - File uploads
- **Nodemailer** 7.0.6 - Email service
- **ExcelJS** 4.4.0 - Excel export
- **PDFKit** 0.17.2 - PDF generation

### Additional Tools
- **CORS** - Cross-origin resource sharing
- **Dotenv** - Environment configuration
- **Nodemon** - Development hot-reload

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- Git

### Clone Repository
```bash
git clone https://github.com/Sivag28/Industry_Relation_Application.git
cd Industry_Relation_Application/mern-app
```

### Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in `backend` directory:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=industry_db
JWT_SECRET=your_jwt_secret
```

### Frontend Setup
```bash
cd ../frontend
npm install
```

### Database Setup
1. Create MySQL database:
```sql
CREATE DATABASE industry_db;
```

2. Import database schema (if available) or run migrations:
```bash
cd backend/migrations
# Run SQL migration files in order
```

3. Configure database connection in `backend/config/db.js`

## ⚙️ Configuration

### Environment Variables

**Backend** (`backend/.env`):
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=industry_db
JWT_SECRET=your_secure_jwt_secret_key
```

**Frontend** (uses default `http://localhost:5000` for API)

### Database Schema
The application uses the following main tables:
- `users` - Faculty, HOD, IR users
- `students` - Student records
- `student_applications` - Internship applications
- `student_hack_apply` - Hackathon applications
- `applications` - Faculty applications (Industry Visit/Know How)
- `reports` - Final report submissions
- `hackathon_events` - Hackathon event listings

## 🚀 Usage

### Start Backend Server
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

### Start Frontend Development Server
```bash
cd frontend
npm start
# React app runs on http://localhost:3000
```

### Access the Application
Open browser and navigate to: `http://localhost:3000`

### Login Credentials
Contact your administrator for login credentials or create accounts through the registration flow.

## 📁 Project Structure

```
mern-app/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication & validation
│   ├── uploads/         # File upload directory
│   └── server.js        # Express server entry point
│
├── frontend/
│   ├── public/          # Static assets
│   └── src/
│       ├── components/  # Reusable components
│       ├── pages/       # Page components
│       ├── styles/      # CSS files
│       ├── App.jsx      # Main app component
│       └── index.js     # React entry point
│
└── README.md
```

## 👥 User Roles

### 1. Student
- Register and login
- Submit applications (Internship, Hackathon)
- Upload final reports
- Track application status

### 2. Faculty (Tutor)
- Manage ward students
- Approve/reject applications
- View ward-wise reports
- Submit faculty applications

### 3. HOD (Head of Department)
- Department-wide oversight
- Approve/reject applications
- View department reports with analytics
- Export reports

### 4. IR (Industry Relations - vadmin)
- College-wide access
- Final approval authority
- Comprehensive analytics
- Export data across departments

## 🎨 Design Features

- **Unified Blue Theme** - Consistent gradient design (`from-blue-500 to-blue-700`)
- **Mobile Responsive** - Hamburger menu navigation for mobile devices
- **Modern UI** - Card-based layouts with smooth transitions
- **Interactive Dashboards** - Real-time statistics and charts
- **Status Badges** - Color-coded application status (Approved/Pending/Rejected)
- **Export Functionality** - Download reports in Excel/PDF formats

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Department-level data restrictions
- Ward-wise data filtering for faculty
- Secure file upload handling

## 📊 Reporting & Analytics

- **Application Type Breakdown** - Internship, Hackathon, Industry Visit, Industry Know How
- **Domain Statistics** - Top domains with visual rankings
- **Status Tracking** - Approved, Pending, Rejected counts
- **Unique Student Metrics** - Count distinct students across applications
- **Date Range Filtering** - Semester and Academic Year filters
- **Export Options** - Excel and PDF export with filtering

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Authors

**National Engineering College**
- Industry Relations Department
- Email: ir@nec.edu.in

## 🙏 Acknowledgments

- National Engineering College for project requirements
- All contributors and testers
- Open-source community for amazing tools

---

**© 2025 National Engineering College - Industry Relations Department**

For issues and support, please create an issue in the GitHub repository.