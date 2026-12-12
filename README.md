# 🌱 NutriShare – Food Donation and Redistribution Platform

<p align="center">
  <img src="./screenshots/homepage.png" alt="NutriShare Application Homepage" width="100%">
</p>

<p align="center">
  <strong>Share Food. Reduce Waste. Support Communities.</strong>
</p>

<p align="center">
  A full-stack food donation and redistribution platform that connects food donors, charities, volunteers, and communities to make surplus food sharing more accessible and organized.
</p>

---

## 📌 Overview

**NutriShare** is a web-based food donation and redistribution platform developed to connect individuals and organizations with surplus food to communities and people who need it.

The platform provides a centralized system where donors can publish available food donations, charities can discover and request food, and volunteers can assist with donation deliveries. It aims to simplify the food-sharing process while supporting better coordination between different participants.

NutriShare provides role-based functionality for donors, charities, volunteers, community members, and administrators. Each user type has access to relevant features and dashboards according to their responsibilities.

The system integrates a React frontend, Node.js and Express.js backend, MySQL database, and JWT-based authentication to provide a complete full-stack application.

## ✨ Key Features

### 🍱 Food Donation Management

### 🔍 Food Discovery

### 🤝 Donation Request Management

### 🚚 Volunteer Delivery Management

### 👥 Role-Based User Management

### 📊 Administrator Dashboard

### 🔐 Authentication and Security

### 🔔 Notification Management

### 👤 User Profile Management

---

## 🛠️ Technologies Used

| Category | Technologies |
|:---|:---|
| 🎨 **Frontend** | React.js, JavaScript, HTML5, CSS3 |
| ⚙️ **Backend** | Node.js, Express.js |
| 🗄️ **Database** | MySQL |
| 🔐 **Authentication** | JSON Web Token (JWT), bcryptjs |
| 🔧 **Version Control** | Git and GitHub |

## 🏗️ System Architecture

NutriShare follows a three-tier client-server architecture consisting of a frontend application, backend API, and relational database.

```text
                 USERS
                   |
                   v
            REACT FRONTEND
          (React + Vite + CSS)
                   |
                   |
             HTTP / REST API
                   |
                   v
          NODE.JS / EXPRESS
              BACKEND
                   |
       -------------------------
       |           |           |
       v           v           v
  CONTROLLERS   MIDDLEWARE   ROUTES
       |
       v
     SEQUELIZE ORM
       |
       v
    MYSQL DATABASE
```

The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, user management, donation operations, donation requests, delivery coordination, and administrative functions.

Sequelize is used as the ORM to interact with the MySQL database and manage application data.

## 👥 User Roles

| User Role | Main Responsibilities |
|:---|:---|
| Donor | Create food donations, manage listings, and review requests. |
| Charity | Discover available donations and request food. |
| Volunteer | Manage assigned deliveries and update delivery progress. |
| Community Member | Access community-oriented platform functionality. |
| Administrator | Manage users, approvals, donations, requests, deliveries, and reports. |

## 📂 Project Structure

```text
NutriShare/
│
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── deliveryController.js
│   │   ├── donationController.js
│   │   └── donationRequestController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Delivery.js
│   │   ├── Donation.js
│   │   ├── DonationRequest.js
│   │   ├── Notification.js
│   │   ├── User.js
│   │   └── index.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── deliveryRoutes.js
│   │   ├── donationRequestRoutes.js
│   │   └── donationRoutes.js
│   │
│   ├── scripts/
│   │   ├── createAdmin.js
│   │   ├── testModels.js
│   │   └── testMysql.js
│   │
│   ├── utils/
│   │   └── generateToken.js
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   └── dashboards/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── screenshots/
│   └── homepage.png
│
├── .gitignore
└── README.md
```

## 🗄️ Database

NutriShare uses **MySQL** as its relational database management system, with Sequelize handling database operations and model relationships.

The application includes database models for:

- **Users:** Stores user information, roles, verification details, and account statuses.
- **Donations:** Stores food donation details, quantities, categories, expiry dates, and pickup locations.
- **Donation Requests:** Manages food requests, requested quantities, and request statuses.
- **Deliveries:** Stores volunteer assignments and delivery progress.
- **Notifications:** Manages user notifications and their read statuses.

The database is initialized through the Sequelize configuration when the backend starts.

## 🔄 Food Redistribution Workflow

NutriShare organizes the food-sharing process through the following workflow:

1. **Food Donation:** Donors register and publish available surplus food with relevant details.
2. **Food Discovery:** Charities browse available donations and identify suitable food.
3. **Donation Request:** Charities submit requests specifying the required quantities.
4. **Request Review:** Donors review incoming requests and approve or reject them.
5. **Volunteer Assignment:** Administrators assign volunteers to approved deliveries.
6. **Delivery Coordination:** Volunteers manage their assigned deliveries and update their progress.
7. **Completion:** Delivery records are updated when the handover is completed.

## ⚙️ Installation and Execution

### Prerequisites

Ensure the following software is installed:

- Node.js
- npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd NutriShare
```

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` directory using `.env.example` as a reference.

Configure the required environment variables:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_NAME=nutrishare
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Make sure the MySQL server is running and the configured database credentials are correct.

### 4. Start the Backend Server

From the `backend` directory, run:

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

API base URL:

```text
http://localhost:5000/api
```

### 5. Configure the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd NutriShare/frontend
```

Install frontend dependencies:

```bash
npm install
```

### 6. Start the Frontend Application

Run:

```bash
npm run dev
```

The frontend development server will be available at:

```text
http://localhost:5173
```

Open the application in your browser to access NutriShare.

---

## 🎯 Project Objectives

- Provide a centralized platform for food donation and redistribution.
- Connect food donors with charities and communities.
- Make surplus food discovery and requesting more accessible.
- Improve coordination between donors, charities, and volunteers.
- Organize donation requests and delivery operations.
- Support transparent management through role-based dashboards.
- Contribute towards reducing food waste and supporting communities.

## 🚀 Future Improvements

- 📍 Location-Based Matching: Connect nearby donors, charities, and volunteers through location-based recommendations.
- 🔔 Real-Time Notifications: Provide instant updates on donation requests, approvals, volunteer assignments, and delivery progress.


## 🌍 About the Project

NutriShare demonstrates the development of a full-stack web application that addresses food redistribution through technology.

By integrating user authentication, role-based access control, food donation management, donation requests, volunteer delivery coordination, and administrative operations, the platform provides a structured approach to connecting surplus food with people and organizations in need.

The project combines modern frontend development, backend API design, relational database management, and secure authentication into a unified food-sharing platform.

## 👩‍💻 Author

Kavithma Herath

NutriShare – Smart Food Sharing and Donation Management System

---

<p align="center">
  <strong>🌱 NutriShare – Share Food, Reduce Waste, Make a Difference.</strong>
</p>