# School Management System

A full-stack School Management System designed to simplify and manage daily school operations through role-based access, centralized academic records, attendance, fees, examinations, assignments, and library management.

## Live Application

- **Frontend:** https://school-management-system-48mq.vercel.app
- **Backend API:** https://schoolmanagementsystem-kpc0.onrender.com
- **Recruiter Demo:** Available through the Recruiter Demo option on the login page.
- **Demo Backend:** https://schoolmanagementsystem-1-1gr5.onrender.com

## Project Overview

The School Management System provides a centralized platform for administrators, teachers, students, accountants, and librarians.

Each user receives access to features according to their assigned role. The system uses authentication and backend authorization to protect school information.

A separate read-only demo environment is provided so recruiters can explore the application without accessing real school records.

## User Roles

| Role | Access |
|---|---|
| Admin | Manage school operations and records |
| Principal | View authorized school information |
| Teacher | Manage assigned classes, attendance, marks and assignments |
| Student | View personal academic information |
| Accountant | Manage and view authorized fee records |
| Librarian | Manage library operations |

## Features

### 1. Authentication and Authorization
- Secure login with email and password.
- JWT-based authentication.
- OTP email verification for regular login.
- Role-based access control.
- Admin-created student and employee accounts.
- Protected frontend routes and backend APIs.

### 2. Dashboard
- Student statistics.
- Employee statistics.
- Income and expense information.
- Attendance summaries.
- Role-specific dashboard access.

### 3. Student Management
- Student admission and registration.
- Student profile management.
- Class and section allocation.
- Student account linking.
- Student academic information.

### 4. Employee and Teacher Management
- Employee registration and profiles.
- Teacher account linking.
- Employee attendance.
- Employee status management.
- Teacher-specific access to assigned academic records.

### 5. Class and Subject Management
- Class and section management.
- Subject allocation.
- Teacher assignment to subjects.
- Teacher-specific class and student access.

### 6. Attendance Management
- Student attendance.
- Employee attendance.
- Attendance by date.
- Attendance summaries.
- Personal attendance records.

### 7. Examination and Marks
- Enter student marks.
- Examination-wise marks management.
- Student-specific marks viewing.
- Teacher access restricted to assigned subjects and classes.

### 8. Assignment Management
- Create and publish assignments.
- Homework, quizzes, tests and projects.
- Assignment attachments.
- Student submissions.
- Submission status tracking.
- Teacher evaluation and remarks.

### 9. Fee Management
- Fee structure management.
- Student fee assignments.
- Fee payment records.
- Student fee information.

### 10. Timetable Management
- Class timetable management.
- Subject and teacher allocation.
- Weekly timetable viewing.
- Student and teacher timetable access.

### 11. Library Management
- Book management.
- Library records.
- Role-based librarian access.

### 12. Recruiter Demo Environment
- Separate MongoDB demo database.
- Five demo accounts: Admin, Teacher, Student, Accountant and Librarian.
- Read-only access.
- Demo login without OTP.
- No access to real school records.
- Restrictions on modifying or deleting school records.

## Technologies Used

### Frontend
- React.js
- JavaScript
- Bootstrap
- HTML5
- CSS3
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Socket.IO

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Database hosting
- GitHub – Version control

## Project Structure

```text
SchoolManagementSystem/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   ├── demoServer.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── App.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ngagana01/SchoolManagementSystem.git

cd SchoolManagementSystem
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder.

Configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000

EMAIL_USER=your_email
EMAIL_APP_PASSWORD=your_email_app_password
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file inside the frontend folder:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_DEMO_API_URL=http://localhost:5001
```

Start the frontend:

```bash
npm start
```

The application will run at:

```text
http://localhost:3000
```

## Recruiter Demo

The application provides a separate demo environment for exploring the system.

**Available demo roles:**
- Admin
- Teacher
- Student
- Accountant
- Librarian

To access the demo:

1. Open the live application.
2. Select **Recruiter Demo** on the login page.
3. Use the demo credentials provided by the project owner.
4. Explore the available dashboard and modules.

Demo accounts are read-only. Changes to school records are disabled.

The demo uses a separate MongoDB database named `school_management_demo`.

**Security:** Demo credentials and passwords are not stored in this repository.

## Deployment

The project uses separate deployment services:

| Component | Platform |
|---|---|
| Main Frontend | Vercel |
| Main Backend | Render |
| Demo Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

The main backend and demo backend use separate database configurations. The demo backend connects specifically to the `school_management_demo` database.

## Security Considerations

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Backend middleware verifies user roles and permissions.
- Student access is linked to student records.
- Teacher access is restricted to assigned subjects and classes.
- Demo accounts have read-only restrictions.
- Environment variables and credentials are excluded from version control.

## Future Enhancements

- Online fee payment integration.
- Salary and payroll management.
- Advanced academic performance analytics.
- More detailed reporting and exports.
- Additional notification features.

