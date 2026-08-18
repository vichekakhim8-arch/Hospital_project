# Smart Hospital Management System

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=28&duration=3000&pause=1000&color=2563EB&center=true&vCenter=true&width=850&lines=Smart+Hospital+Management+System;Modern+Healthcare+Management+Platform;Secure+%7C+Scalable+%7C+Efficient" alt="Smart Hospital Management System" />
</p>

<p align="center">
  A modern full-stack healthcare management platform designed to digitize and streamline hospital operations.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-10-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 10" />
  <img src="https://img.shields.io/badge/Vue.js-3-42B883?style=for-the-badge&logo=vue.js&logoColor=white" alt="Vue.js 3" />
  <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap 5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange?style=flat-square" alt="Project Status" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/PRs-Welcome-blue?style=flat-square" alt="Pull Requests" />
</p>

---

## Table of Contents

* [Overview](#overview)
* [Project Goals](#project-goals)
* [Key Features](#key-features)
* [System Modules](#system-modules)
* [Technology Stack](#technology-stack)
* [System Architecture](#system-architecture)
* [Project Structure](#project-structure)
* [Frontend Architecture](#frontend-architecture)
* [Backend Architecture](#backend-architecture)
* [Data Flow](#data-flow)
* [User Roles](#user-roles)
* [Database](#database)
* [Installation](#installation)
* [Environment Configuration](#environment-configuration)
* [Running the Project](#running-the-project)
* [Testing](#testing)
* [Git Workflow](#git-workflow)
* [Branch Naming](#branch-naming)
* [Commit Convention](#commit-convention)
* [Screenshots](#screenshots)
* [Security](#security)
* [Roadmap](#roadmap)
* [Contributing](#contributing)
* [Development Team](#development-team)
* [License](#license)

---

## Overview

**Smart Hospital Management System** is a full-stack healthcare management platform designed to digitize, centralize, and streamline hospital operations.

The system provides a centralized platform for managing patients, doctors, nurses, appointments, departments, pharmacy operations, laboratory services, billing, payments, reports, and system users.

The platform is designed with a modular architecture so that each hospital department can manage its operations efficiently while sharing centralized data through a secure backend API.

### System Objectives

| Objective              | Description                                           |
| ---------------------- | ----------------------------------------------------- |
| Centralized Management | Manage hospital operations through a single platform  |
| Patient Care           | Maintain organized patient and medical information    |
| Staff Management       | Manage doctors, nurses, and hospital staff            |
| Appointment Management | Schedule and manage patient appointments              |
| Pharmacy Management    | Manage medicines, inventory, prescriptions, and sales |
| Laboratory Management  | Manage tests, requests, samples, and results          |
| Financial Management   | Manage invoices, payments, and revenue                |
| Reporting              | Generate reports and analyze hospital data            |
| Security               | Protect users and hospital information                |

---

## Project Goals

The main goal of this project is to build a reliable and scalable hospital management platform that reduces manual processes and improves operational efficiency.

### Primary Goals

* Digitize hospital operations
* Reduce manual data entry
* Centralize hospital information
* Improve patient management
* Improve appointment scheduling
* Simplify pharmacy management
* Streamline laboratory operations
* Improve billing management
* Provide useful reports and analytics
* Implement secure role-based access
* Provide a responsive and professional user interface

---

# Key Features

## Authentication and Authorization

The authentication module provides secure access to the system based on user roles and permissions.

### Features

* User registration
* User login
* Logout
* Role-based access control
* Protected routes
* User profile management
* Password management
* Permission management
* API authentication
* Session management

---

## Patient Management

The patient management module provides a centralized location for storing and managing patient information.

### Features

* Patient registration
* Patient profiles
* Personal information
* Medical information
* Medical history
* Emergency information
* Patient search
* Patient filtering
* Patient status management
* Patient appointment history

---

## Doctor Management

The doctor management module allows administrators and hospital staff to manage doctors and their professional information.

### Features

* Doctor registration
* Doctor profiles
* Doctor specialization
* Department assignment
* Doctor availability
* Doctor schedules
* Appointment management
* Patient consultation history

---

## Nurse Management

The nurse management module provides tools for managing nursing staff.

### Features

* Nurse profiles
* Department assignment
* Schedule management
* Patient assignment
* Availability management
* Staff information management

---

## Department Management

The department module allows the hospital to organize medical and administrative departments.

### Features

* Create departments
* Update departments
* Delete departments
* Department details
* Assign doctors
* Assign nurses
* Department status management

---

## Appointment Management

The appointment module manages patient visits and doctor schedules.

### Features

* Create appointments
* Reschedule appointments
* Cancel appointments
* Appointment status
* Doctor availability
* Appointment schedules
* Patient appointment history
* Appointment search
* Appointment filtering

### Appointment Status

```text
Pending
   |
   v
Confirmed
   |
   v
Completed

or

Pending
   |
   v
Cancelled
```

---

## Pharmacy Management

The pharmacy module manages medicines, inventory, prescriptions, and pharmacy sales.

### Features

* Medicine management
* Product management
* Inventory management
* Stock tracking
* Pharmacy POS
* Sales management
* Prescription management
* Low-stock monitoring
* Medicine search
* Medicine filtering
* Sales history

### Pharmacy Flow

```text
Medicine
   |
   v
Inventory
   |
   v
Prescription
   |
   v
Pharmacy POS
   |
   v
Sale
   |
   v
Payment
```

---

## Laboratory Management

The laboratory module manages medical tests and laboratory results.

### Features

* Laboratory test management
* Test requests
* Sample management
* Test processing
* Test results
* Result history
* Laboratory reports
* Test search
* Test filtering

### Laboratory Flow

```text
Doctor
   |
   v
Test Request
   |
   v
Sample Collection
   |
   v
Laboratory Test
   |
   v
Result
   |
   v
Doctor / Patient
```

---

## Billing Management

The billing module manages hospital financial transactions.

### Features

* Invoice generation
* Payment tracking
* Billing history
* Payment status
* Revenue management
* Revenue reports
* Transaction history
* Invoice search

---

## Reports and Analytics

The reporting module provides hospital management with useful information and statistics.

### Reports

* Patient reports
* Doctor reports
* Appointment reports
* Pharmacy sales reports
* Laboratory reports
* Billing reports
* Revenue reports
* System activity reports

### Dashboard Analytics

* Total patients
* Total doctors
* Total appointments
* Pharmacy sales
* Laboratory tests
* Total revenue
* Recent activities
* Monthly statistics

---

# System Modules

```text
Smart Hospital Management System
│
├── Authentication
│   ├── Login
│   ├── Registration
│   ├── Roles
│   └── Permissions
│
├── Dashboard
│   ├── Statistics
│   ├── Charts
│   └── Recent Activities
│
├── Patients
│   ├── Patient List
│   ├── Patient Profile
│   ├── Medical History
│   └── Appointments
│
├── Doctors
│   ├── Doctor List
│   ├── Doctor Profile
│   ├── Specializations
│   └── Availability
│
├── Nurses
│   ├── Nurse List
│   ├── Nurse Profile
│   └── Schedules
│
├── Departments
│   ├── Department List
│   ├── Department Details
│   └── Staff Assignment
│
├── Appointments
│   ├── Create
│   ├── Schedule
│   ├── Reschedule
│   └── Cancellation
│
├── Pharmacy
│   ├── Medicines
│   ├── Inventory
│   ├── Prescriptions
│   ├── POS
│   └── Sales
│
├── Laboratory
│   ├── Tests
│   ├── Requests
│   ├── Samples
│   └── Results
│
├── Billing
│   ├── Invoices
│   ├── Payments
│   └── Revenue
│
└── Reports
    ├── Patient Reports
    ├── Appointment Reports
    ├── Pharmacy Reports
    ├── Laboratory Reports
    └── Revenue Reports
```

---

# Technology Stack

## Frontend

| Technology  | Purpose                            |
| ----------- | ---------------------------------- |
| Vue.js 3    | Frontend framework                 |
| Vite        | Development and build tool         |
| Bootstrap 5 | UI framework and responsive design |
| CSS3        | Custom styling                     |
| Axios       | API communication                  |
| Vue Router  | Application routing                |

## Backend

| Technology      | Purpose                      |
| --------------- | ---------------------------- |
| Laravel 10      | Backend framework            |
| PHP 8.2+        | Backend programming language |
| REST API        | Client-server communication  |
| Laravel Sanctum | API authentication           |
| Eloquent ORM    | Database interaction         |

## Database

| Technology      | Purpose                        |
| --------------- | ------------------------------ |
| MySQL           | Relational database            |
| MySQL Workbench | Database management and design |
| Eloquent ORM    | Database operations            |

## Development Tools

| Tool     | Purpose                          |
| -------- | -------------------------------- |
| Git      | Version control                  |
| GitHub   | Source code management           |
| VS Code  | Code editor                      |
| Postman  | API testing                      |
| XAMPP    | Local development environment    |
| Composer | PHP dependency management        |
| npm      | JavaScript dependency management |

---

# System Architecture

```text
                         SMART HOSPITAL MANAGEMENT SYSTEM
                                      |
                 +--------------------+--------------------+
                 |                                         |
                 v                                         v
            FRONTEND                                   BACKEND
                 |                                         |
          +------+-------+                         +-------+-------+
          |              |                         |               |
       Vue.js 3      Bootstrap 5              Laravel 10      Sanctum
          |              |                         |               |
          +------+-------+                         +-------+-------+
                 |                                         |
                 +-------------------+---------------------+
                                     |
                                     v
                                  REST API
                                     |
                                     v
                                  MySQL
```

---

# Frontend Architecture

The frontend is built with Vue.js 3 and follows a modular component-based architecture.

```text
frontend/
│
├── src/
│   │
│   ├── assets/
│   │   ├── css/
│   │   ├── images/
│   │   └── ...
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── doctors/
│   │   ├── appointments/
│   │   ├── pharmacy/
│   │   ├── laboratory/
│   │   └── billing/
│   │
│   ├── views/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── doctors/
│   │   ├── appointments/
│   │   ├── pharmacy/
│   │   ├── laboratory/
│   │   ├── billing/
│   │   └── reports/
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── patient.js
│   │   ├── doctor.js
│   │   ├── pharmacy.js
│   │   └── laboratory.js
│   │
│   ├── router/
│   │   └── index.js
│   │
│   ├── layouts/
│   │   ├── AdminLayout.vue
│   │   ├── DashboardLayout.vue
│   │   └── AuthLayout.vue
│   │
│   ├── App.vue
│   └── main.js
│
└── package.json
```

---

# Backend Architecture

The backend is built with Laravel 10 and follows a structured API architecture.

```text
backend/
│
├── app/
│   │
│   ├── Http/
│   │   ├── Controllers/
│   │   ├── Middleware/
│   │   └── Requests/
│   │
│   ├── Models/
│   │
│   ├── Services/
│   │
│   └── Providers/
│
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
│
├── routes/
│   ├── api.php
│   └── web.php
│
├── config/
├── storage/
├── tests/
├── .env.example
├── artisan
└── composer.json
```

---

# Project Structure

```text
Smart_Hospital_Management/
│
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   ├── Models/
│   │   ├── Services/
│   │   └── Providers/
│   │
│   ├── database/
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── factories/
│   │
│   ├── routes/
│   │   ├── api.php
│   │   └── web.php
│   │
│   ├── config/
│   ├── storage/
│   ├── tests/
│   ├── .env.example
│   ├── artisan
│   └── composer.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── views/
│   │   ├── services/
│   │   ├── router/
│   │   ├── layouts/
│   │   ├── App.vue
│   │   └── main.js
│   │
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── docs/
│   ├── screenshots/
│   ├── architecture/
│   └── database/
│
├── README.md
├── .gitignore
└── LICENSE
```

---

# Data Flow

```text
User
  |
  v
Vue Component
  |
  v
Vue Router
  |
  v
Service Layer
  |
  v
Axios
  |
  v
Laravel REST API
  |
  v
Controller
  |
  v
Request Validation
  |
  v
Service Layer
  |
  v
Eloquent ORM
  |
  v
MySQL Database
```

### Example Request Flow

```text
Create Patient
      |
      v
PatientForm.vue
      |
      v
patientService.js
      |
      v
Axios POST Request
      |
      v
POST /api/patients
      |
      v
PatientController
      |
      v
PatientService
      |
      v
Patient Model
      |
      v
MySQL
```

---

# User Roles

| Role             | Responsibilities                                        |
| ---------------- | ------------------------------------------------------- |
| Administrator    | Full system management                                  |
| Doctor           | Patients, appointments, and medical information         |
| Nurse            | Patient care and appointment assistance                 |
| Pharmacist       | Medicines, inventory, prescriptions, and sales          |
| Laboratory Staff | Laboratory tests, requests, and results                 |
| Accountant       | Billing, payments, and revenue                          |
| Patient          | Profile, appointments, and personal medical information |

---

# Database

The system uses **MySQL** as the primary relational database.

### Main Entities

```text
User
 |
 +-- Doctor
 |
 +-- Nurse
 |
 +-- Patient
 |
 +-- Pharmacist
 |
 +-- Laboratory Staff
 |
 +-- Accountant

Patient
 |
 +-- Appointment
 |
 +-- Medical Record
 |
 +-- Prescription
 |
 +-- Laboratory Request
 |
 +-- Invoice

Doctor
 |
 +-- Appointment
 |
 +-- Department

Pharmacy
 |
 +-- Medicine
 |
 +-- Inventory
 |
 +-- Prescription
 |
 +-- Sale

Laboratory
 |
 +-- Test
 |
 +-- Request
 |
 +-- Result

Billing
 |
 +-- Invoice
 |
 +-- Payment
```

---

# Installation

## Prerequisites

Make sure the following tools are installed:

```text
PHP >= 8.2
Composer
Node.js
npm
MySQL
XAMPP
Git
```

---

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Smart_Hospital_Management.git
```

Move into the project directory:

```bash
cd Smart_Hospital_Management
```

---

# Backend Installation

Move into the backend directory:

```bash
cd backend
```

Install PHP dependencies:

```bash
composer install
```

Create the environment file:

```bash
cp .env.example .env
```

Generate the Laravel application key:

```bash
php artisan key:generate
```

---

# Environment Configuration

Open:

```text
backend/.env
```

Configure the database:

```env
APP_NAME="Smart Hospital Management System"
APP_ENV=local
APP_DEBUG=true

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smart_hospital
DB_USERNAME=root
DB_PASSWORD=
```

Create the database in MySQL:

```sql
CREATE DATABASE smart_hospital;
```

Run database migrations:

```bash
php artisan migrate
```

Run database seeders if available:

```bash
php artisan db:seed
```

Or:

```bash
php artisan migrate --seed
```

---

# Start Backend

Run:

```bash
php artisan serve
```

The backend API will be available at:

```text
http://127.0.0.1:8000
```

API base URL:

```text
http://127.0.0.1:8000/api
```

---

# Frontend Installation

Open a new terminal.

Move into the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Install Bootstrap:

```bash
npm install bootstrap
```

Install Axios:

```bash
npm install axios
```

Install Vue Router:

```bash
npm install vue-router
```

---

# Frontend Environment

Create:

```text
frontend/.env
```

Add:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

---

# Start Frontend

Run:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

# Build for Production

Build the frontend:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

# Testing

## Backend Tests

Run Laravel tests:

```bash
php artisan test
```

Run a specific test:

```bash
php artisan test --filter=PatientTest
```

---

## Frontend Checks

Run the development build:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

Preview production:

```bash
npm run preview
```

---

# API Testing

The backend API can be tested using Postman.

Example endpoints:

```text
POST   /api/login
POST   /api/register

GET    /api/patients
POST   /api/patients
GET    /api/patients/{id}
PUT    /api/patients/{id}
DELETE /api/patients/{id}

GET    /api/doctors
POST   /api/doctors

GET    /api/appointments
POST   /api/appointments

GET    /api/pharmacy/products
POST   /api/pharmacy/products

GET    /api/laboratory/tests
POST   /api/laboratory/tests

GET    /api/billing/invoices
POST   /api/billing/invoices
```

The exact endpoints may change as the project develops.

---

# Git Workflow

The project uses Git and GitHub for team collaboration.

## 1. Update Main Branch

```bash
git checkout main
git pull origin main
```

## 2. Create a Feature Branch

Example:

```bash
git checkout -b feature/pharmacy
```

## 3. Develop Your Feature

Make your changes and test them locally.

## 4. Check Changes

```bash
git status
```

## 5. Stage Changes

```bash
git add .
```

## 6. Commit Changes

```bash
git commit -m "feat: add pharmacy module"
```

## 7. Push Branch

```bash
git push -u origin feature/pharmacy
```

## 8. Create Pull Request

After pushing the branch:

```text
GitHub
   |
   v
Repository
   |
   v
Pull Requests
   |
   v
New Pull Request
   |
   v
feature/pharmacy -> main
```

---

# Branch Naming

Use clear and consistent branch names.

### Features

```text
feature/authentication
feature/patient
feature/doctor
feature/nurse
feature/department
feature/appointment
feature/pharmacy
feature/laboratory
feature/billing
feature/reports
```

### Bug Fixes

```text
fix/login-error
fix/patient-validation
fix/appointment-error
fix/pharmacy-stock
fix/laboratory-result
```

### Improvements

```text
refactor/patient-service
refactor/api-structure
improve/dashboard
improve/performance
```

---

# Commit Convention

Use meaningful commit messages.

### Feature

```bash
git commit -m "feat: add patient management"
```

### Bug Fix

```bash
git commit -m "fix: resolve patient validation error"
```

### Refactoring

```bash
git commit -m "refactor: improve patient service"
```

### Documentation

```bash
git commit -m "docs: update README"
```

### Styling

```bash
git commit -m "style: improve dashboard layout"
```

### Testing

```bash
git commit -m "test: add patient API tests"
```

---

# Screenshots

Project screenshots can be stored inside:

```text
docs/screenshots/
```

Recommended screenshots:

```text
docs/
└── screenshots/
    ├── login.png
    ├── dashboard.png
    ├── patients.png
    ├── doctors.png
    ├── appointments.png
    ├── pharmacy.png
    ├── laboratory.png
    ├── billing.png
    └── reports.png
```

### Dashboard

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="900" />
</p>

### Patient Management

<p align="center">
  <img src="docs/screenshots/patients.png" alt="Patient Management" width="900" />
</p>

### Pharmacy

<p align="center">
  <img src="docs/screenshots/pharmacy.png" alt="Pharmacy Management" width="900" />
</p>

### Laboratory

<p align="center">
  <img src="docs/screenshots/laboratory.png" alt="Laboratory Management" width="900" />
</p>

---

# UI Design

The frontend is designed using a modern healthcare dashboard style.

### Design Characteristics

```text
Modern Dashboard
       |
       +-- Responsive Layout
       |
       +-- Bootstrap 5
       |
       +-- Custom CSS3
       |
       +-- Reusable Components
       |
       +-- Data Tables
       |
       +-- Forms
       |
       +-- Modals
       |
       +-- Charts
       |
       +-- Search and Filtering
       |
       +-- Sidebar Navigation
```

The interface is designed to provide a consistent user experience across desktop, tablet, and mobile devices.

---

# Security

Security is an important part of the system because the platform manages hospital and patient information.

### Security Features

* Authentication
* Authorization
* Role-based access control
* Protected API routes
* Request validation
* Password hashing
* Laravel Sanctum
* Environment variables
* Database access control
* Secure API communication
* Protected credentials

### Environment Security

Never commit sensitive information such as:

```text
.env
Database passwords
API keys
Application secrets
Production credentials
Private tokens
```

Make sure `.env` is included in `.gitignore`.

---

# Development Workflow

```text
                         Project Task
                              |
                              v
                     Create Issue / Task
                              |
                              v
                     Create Feature Branch
                              |
                              v
                         Development
                              |
                              v
                       Local Testing
                              |
                              v
                         Git Commit
                              |
                              v
                       Push to GitHub
                              |
                              v
                      Create Pull Request
                              |
                              v
                         Code Review
                              |
                              v
                           Testing
                              |
                              v
                           Merge
                              |
                              v
                       Main Branch
```

---

# Roadmap

## Completed

* [x] Project initialization
* [x] Frontend structure
* [x] Backend structure
* [x] Database configuration
* [x] Authentication structure
* [x] Dashboard structure

## In Development

* [ ] Patient management
* [ ] Doctor management
* [ ] Nurse management
* [ ] Department management
* [ ] Appointment management
* [ ] Pharmacy management
* [ ] Laboratory management
* [ ] Billing management
* [ ] Reports and analytics

## Future Improvements

* [ ] Notification system
* [ ] Email notifications
* [ ] Advanced role permissions
* [ ] Advanced analytics
* [ ] PDF report generation
* [ ] Invoice printing
* [ ] Appointment reminders
* [ ] Audit logs
* [ ] Backup and restore
* [ ] Production deployment
* [ ] Performance optimization
* [ ] Automated testing

---

# Contributing

Contributions are welcome.

Before contributing, make sure you:

1. Pull the latest changes from `main`.
2. Create a new feature branch.
3. Follow the project coding standards.
4. Test your changes locally.
5. Use meaningful commit messages.
6. Push your branch.
7. Create a Pull Request.
8. Wait for code review before merging.

Example:

```bash
git checkout main
git pull origin main

git checkout -b feature/patient

git add .
git commit -m "feat: add patient management"

git push -u origin feature/patient
```

---

# Development Team

## Team Structure

| Team          | Responsibility                                |
| ------------- | --------------------------------------------- |
| Frontend Team | Vue.js, Bootstrap, CSS, UI components         |
| Backend Team  | Laravel, PHP, REST API                        |
| Database Team | MySQL, migrations, relationships              |
| QA Team       | Testing and quality assurance                 |
| DevOps        | GitHub, deployment, environment configuration |

### Development Principles

The team follows:

* Clean code
* Modular architecture
* Reusable components
* Consistent naming
* Meaningful commits
* Feature branches
* Pull requests
* Code reviews
* Testing before merging

---

# Project Status

<p align="center">
  <img src="https://img.shields.io/badge/Development-Active-2563EB?style=for-the-badge" alt="Development Status" />
</p>

The project is currently under active development. Features and modules may change as development progresses.

---

# License

This project is licensed under the **MIT License**.

See the `LICENSE` file for more information.

---

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=2563EB&height=120&section=footer" alt="Footer" />
</p>

<p align="center">
  <strong>Smart Hospital Management System</strong>
  <br />
  Modern, Secure, Scalable, and Efficient Healthcare Management
</p>
