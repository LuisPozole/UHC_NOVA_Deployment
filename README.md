# ⚔️ Plataforma UHC NOVA: SaaS para Torneos E-Sports

![Dashboard View](screenshots/dashboard_full.png)

**UHC NOVA** es un sistema de gestión de torneos *full-stack* de nivel premium, diseñado para automatizar y administrar eventos competitivos de e-sports en la modalidad Ultra Hardcore (UHC). La plataforma integra un panel de control en tiempo real, arquitecturas complejas para la jerarquización de equipos y un panel administrativo (*back-office*) altamente seguro.

Desarrollado bajo estrictos estándares de **Clean Code**, diseño de **APIs RESTful** y una **Arquitectura Escalable**, este proyecto constituye una base tecnológica robusta, perfectamente adaptable a entornos empresariales o modelos SaaS (*Software as a Service*).

---

## 💻 Stack Tecnológico y Arquitectura

Construido con tecnologías modernas orientadas a producción, garantizando el máximo rendimiento, seguridad y mantenibilidad del sistema.

| Área | Tecnología | Propósito / Implementación Técnica |
|------|-----------|-------------------------------|
| **Backend API** | Node.js (Express) | Endpoints RESTful de alto rendimiento, middlewares robustos de validación. |
| **Base de Datos** | Prisma ORM, SQLite | Consultas *type-safe*, mapeo de esquemas relacionales complejos, migración ágil a **PostgreSQL** / **MongoDB**. |
| **Frontend** | React, Vite, Tailwind CSS | Arquitectura orientada a componentes, diseño responsivo moderno, modelo SPA. |
| **Seguridad** | JWT, Bcrypt | Autenticación *stateless* mediante tokens, hashing criptográfico de contraseñas. |
| **UX & UI** | Motion (Framer), Radix | Interfaces visuales complejas, micro-animaciones fluidas a 60fps (ej. MagicDock). |

---

## 🚀 Características Principales e Implementación

### 1. Sistema Avanzado de Registro Jerárquico
Diseño de un esquema relacional complejo para soportar Escuadrones (Squads) de 4 jugadores, implementando lógica robusta para la gestión de Capitanes y Reclutas. Esto incluye validaciones exhaustivas a nivel de API para garantizar la integridad de los equipos y las restricciones de capacidad.

<img src="screenshots/registration.png" alt="Formulario de Registro" width="800"/>

### 2. Terminal Segura de "Alto Mando" (Back-office)
Un panel administrativo protegido mediante estrictas capas de middlewares de autorización. Permite a los administradores evaluar métricas, auditar comprobantes multimedia subidos por los usuarios y gestionar las transiciones de las fases del torneo de manera centralizada.

### 3. Dashboards Dinámicos en Tiempo Real
Interfaces construidas en React con gestión de estado avanzada para el monitoreo de la telemetría del evento (Reglamento, Mecánicas activas, Cuenta regresiva del torneo). Basado en una arquitectura de componentes UI modulares y altamente reutilizables.

<img src="screenshots/mechanics.png" alt="Interfaz de Mecánicas" width="800"/>

### 4. Autenticación Criptográfica Basada en JWT
Flujo de acceso seguro que garantiza que únicamente los capitanes de equipo o administradores verificados puedan interactuar con endpoints sensibles, mitigando activamente ataques de escalada de privilegios o accesos no autorizados.

<img src="screenshots/login.png" alt="Interfaz de Acceso" width="800"/>

---

## ⚙️ Instalación y Despliegue

La plataforma opera bajo una arquitectura desacoplada (Cliente-Servidor) que puede ser inicializada de forma paralela y eficiente mediante scripts de automatización.

### Inicio Rápido (Automatizado)
```powershell
# En entornos Windows, simplemente ejecuta el script de arranque
.\start.ps1
Arranque Manual
Backend (Puerto 3000):

Bash
cd backend
npm install
npm run dev
Frontend (Puerto 5173):

Bash
cd frontend
npm install
npm run dev
