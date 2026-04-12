# ⚔️ UHC NOVA Platform: E-Sports Tournament SaaS

![Dashboard View](screenshots/dashboard_full.png)

**UHC NOVA** is a premium, full-stack tournament management system designed to automate competitive Ultra Hardcore (UHC) e-sports events. The platform provides a real-time dashboard, complex team-building hierarchies, and a secure administrative back-office. 

This project was developed with a strong emphasis on **Clean Code**, **RESTful API design**, and **Scalable Architecture**, making it a robust foundation adaptable to enterprise or SaaS environments.

---

## 💻 Tech Stack & Architecture

Built with modern, production-ready technologies to ensure maximum performance, security, and maintainability.

| Area | Technology | Purpose / Skills Demonstrated |
|------|-----------|-------------------------------|
| **Backend API** | Node.js (Express) | High-performance RESTful API endpoints, robust Middlewares. |
| **Database** | Prisma ORM, SQLite | Type-safe queries, complex relational schema mapping, highly adaptable to **MongoDB** / **PostgreSQL**. |
| **Frontend** | React, Vite, Tailwind CSS | Component-driven architecture, responsive modern design, SPAs. |
| **Security** | JWT, Bcrypt | Stateless token authentication, encrypted password hashing. |
| **UX & UI** | Motion (Framer), Radix | Complex visual interfaces, 60fps micro-animations (MagicDock). |

---

## 🚀 Core Features & Implementation Examples

### 1. Advanced Hierarchical Registration
Designed a complex relational schema to support Squads of 4, with robust logic handling Captains and Recruits. This requires thorough API validation to ensure team integrity and capacity logic.

<img src="screenshots/registration.png" alt="Registration Form" width="800"/>

### 2. Secure "Alto Mando" (Admin) Terminal
A protected administrative backend heavily utilizing authorization middlewares. Allows administrators to evaluate data, review uploaded multimedia receipts locally, and transition game phases.

### 3. Dynamic Real-time Dashboards
Crafted with React, implementing state management for real estate tracking (Rules, Mechanics, Tournaments countdown). Focus on modular, reusable UI components.

<img src="screenshots/mechanics.png" alt="Mechanics Interface" width="800"/>

### 4. JWT-Based Authentication
Secure access flow ensuring that only authenticated captains or admins have access to specific functional endpoints, actively guarding against unauthorized scaling.

<img src="screenshots/login.png" alt="Access Interface" width="800"/>

---

## ⚙️ Installation & Operation

The platform relies on two separated environments (Client and Server) that can be instantly booted with custom-built shell utilities.

### Quick Start
```powershell
# In a Windows environment, simply execute the startup script
.\start.ps1
```

### Manual Boot

**Backend (Port 3000):**
```bash
cd backend
npm install
npm run dev
```

**Frontend (Port 5173):**
```bash
cd frontend
npm install
npm run dev
```

---

## 💡 Why This Project Matters

This application goes beyond basic CRUD operations. It tackles real-world startup scenarios by combining **Data Integrity, Complex State Management, UI/UX aesthetics**, and **Security Architectures**. The principles applied here—such as keeping API services agnostic and separating business logic—demonstrate a high capability to adapt to tools like **Python/FastAPI**, **GCP**, or integrate AI APIs in future projects.

_Hecho para guerreros. Creado por evsot71._
