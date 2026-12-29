## NutriShare - An Intelligent Food Redistribution and Donation Management Platform

<p align="center">
  <img src="./screenshots/home.png" alt="NutriShare Application Homepage" width="100%">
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

## ✨ Features

- 🍱 **Food Donation Management** – Create, publish, update, and manage food donations with food categories, quantities, expiry dates, and pickup locations.
- 🔍 **Food Discovery & Donation Requests** – Browse available food donations, submit requests, specify required quantities, and manage request approvals or rejections.
- 🚚 **Volunteer & Delivery Management** – Assign volunteers to approved donations, manage delivery assignments, and track delivery progress and completion.
- 🔐 **Authentication & Role-Based Dashboards** – Register, log in, manage profiles, and access role-based dashboards for donors, charities, volunteers, community members, and administrators.
- 🔔 **Notifications & Status Tracking** – Receive updates about donation requests, approvals, rejections, volunteer assignments, and delivery progress.
- 📊 **Admin Dashboard & Management** – Manage users, donations, donation requests, deliveries, account statuses, and overall platform activities.

---

## 🛠️ Technologies Used

| Category | Technologies |
|:---|:---|
| 🎨 **Frontend** | React.js |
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
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── screenshots/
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

## 🎯 Project Objectives

- Develop a centralized platform to streamline food donation and redistribution.
- Connect food donors, charities, volunteers, and communities through an integrated system.
- Minimize food waste by making surplus food more accessible to organizations and people in need.
- Simplify donation discovery, request processing, and approval management.
- Enhance coordination and transparency throughout food collection and delivery operations.
- Provide secure, role-based access and dedicated dashboards for efficient platform management.
- Promote sustainable food-sharing practices while strengthening community support and social responsibility.

## 🌍 About the Project

NutriShare is a technology-driven solution designed to address food waste and improve food accessibility through an organized digital donation ecosystem, bringing together donors, charities, volunteers, and communities while promoting efficient resource distribution, transparent coordination, and sustainable social impact.

## 👩‍💻 Author

Kavithma Herath

**NutriShare - An Intelligent Food Redistribution and Donation Management Platform**
---

<p align="center">
  <strong> NutriShare – Share Food, Reduce Waste, Support Communities.</strong>
</p>
