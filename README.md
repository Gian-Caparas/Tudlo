<div align="center">

# Tudlo

**Learning Analytics Platform for Tracking Academic Progress and Identifying Learning Gaps**

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.2-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MariaDB](https://img.shields.io/badge/MariaDB-10.4+-003545?style=flat-square&logo=mariadb&logoColor=white)](https://mariadb.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

</div>

---

## Overview

**Tudlo** is a full-stack learning analytics web application designed to help educators see **where** students struggle—not just how they scored overall. Traditional Learning Management Systems (LMS) surface aggregate grades and isolated activity sheets, masking topic-level weaknesses and delaying timely intervention.

Tudlo consolidates class lists, subject offerings, assessments, activities, and item-level scores into a unified platform that:

- Analyzes student mastery by subject, section, assessment, and learning topic
- Visualizes class-wide performance gaps through heatmaps and at-risk flags
- Tracks longitudinal student progress across assessments and terms
- Provides role-tailored portals for **Administrators**, **Teachers**, and **Students**

---

## Table of Contents

- [Key Features](#key-features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Data Import & Sample Datasets](#data-import--sample-datasets)
- [Security & Access Control](#security--access-control)
- [API Reference](#api-reference)
- [Testing & Verification](#testing--verification)
- [Contributing & Git Workflow](#contributing--git-workflow)
- [Academic Context & Team](#academic-context--team)
- [License](#license)

---

## Key Features

### Teacher Portal
- **Analytics Dashboard**: View class-level performance summaries, score distributions, and submission trends across assigned subject offerings.
- **Learning Gap Analysis**: Generate topic-level performance heatmaps, recalculate learning gaps on demand, and identify at-risk students per offering or across all assigned classes.
- **Excel & Bulk Class List Import**: Upload `.xlsx` / `.xls` spreadsheets (parsed server-side with Apache POI) or submit JSON payloads to populate class rosters and records.
- **Subject & Section Mapping**: Manage subjects, class sections, subject offerings, assessments, activities, and scores.
- **Student Management & Support Tracking**: Inspect individual student performance histories and coordinate targeted academic support.

### Student Portal
- **My Learning & Progress**: Track personal progress summaries, assessment scores, activities, and identified learning gaps across enrolled subject offerings.

### Administrator Portal
- **User Account Management**: Create, view, and manage `ADMIN`, `TEACHER`, and `STUDENT` accounts with sequential user ID generation and BCrypt password hashing.
- **Full Operational Visibility**: Oversee sections, subject offerings, and academic records across the institution.

---

## Architecture & Tech Stack

```mermaid
flowchart LR
    Client["React 19 + Vite 8 SPA<br/>(Tailwind CSS 4)"]
    API["Spring Boot 4.1.2 REST API<br/>(Spring Security + JWT + RBAC)"]
    POI["Apache POI 5.3.0<br/>(.xlsx / .xls Import)"]
    DB[("MariaDB 10.4+<br/>(H2 for Tests)")]

    Client -- "HTTPS / JSON + Bearer JWT" --> API
    API --> POI
    API -- "Spring Data JPA / Hibernate" --> DB
```

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, ESLint 10 |
| **Backend** | Java 21, Spring Boot 4.1.2, Spring Web MVC, Spring Data JPA, Spring Security, Jakarta Bean Validation, Lombok |
| **Authentication** | Stateless JWT (`JJWT 0.12.6`, HS256) with BCrypt password hashing |
| **File Processing** | Apache POI 5.3.0 (`poi`, `poi-ooxml`) for `.xlsx` / `.xls` workbook ingestion |
| **Database** | MariaDB 10.4+ (production/local via XAMPP), H2 in-memory database (automated tests) |

---

## Project Structure

```text
Tudlo/
├── 10_sample_subject_datasets/          # Ready-to-use .xlsx datasets for testing imports
├── backend/
│   └── tudlo/                           # Spring Boot REST API
│       ├── pom.xml
│       ├── mvnw / mvnw.cmd
│       └── src/
│           ├── main/
│           │   ├── java/com/csit321G6/groufings/tudlo/
│           │   │   ├── TudloApplication.java
│           │   │   ├── common/          # Shared CrudController/CrudService & exception handling
│           │   │   ├── config/          # SecurityConfig, JWT filter/util, AdminBootstrapSeeder, Dialect
│           │   │   ├── controller/      # REST API controllers
│           │   │   ├── dto/             # Request/response DTOs
│           │   │   ├── entity/          # JPA entities & UserType enum
│           │   │   ├── repository/      # Spring Data JPA repositories
│           │   │   ├── security/        # AccessPolicy (role & resource ownership enforcement)
│           │   │   └── service/         # Domain & analytics business logic
│           │   └── resources/
│           │       └── application.properties
│           └── test/                    # Unit, JPA, and Spring Security integration tests
├── frontend/
│   └── tudlo/                           # React + Vite SPA
│       ├── package.json
│       ├── vite.config.js
│       ├── .env.example
│       └── src/
│           ├── components/              # Shared layout elements & reusable UI primitives
│           ├── config/                  # Environment configuration
│           ├── context/                 # AuthContext provider
│           ├── features/                # Feature views (dashboard, learning-gaps, assess-data, etc.)
│           ├── hooks/                   # Custom React hooks (useAuth, useTeacher)
│           ├── layout/                  # MainLayout shell
│           ├── lib/                     # Fetch/API client wrapper
│           ├── pages/                   # Role-scoped route pages (admin/, teacher/, student/)
│           ├── routes/                  # Application route definitions
│           ├── services/                # Domain API service modules
│           └── utils/                   # Permissions & scoring helpers
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- **Java 21** (JDK 21)
- **Maven 3.9+** *(or use the bundled Maven Wrapper `./mvnw` / `.\mvnw.cmd`)*
- **Node.js 20+** and **npm**
- **MariaDB 10.4+** *(e.g., via XAMPP, Docker, or a local MariaDB installation)*

### 1. Clone the Repository

```bash
git clone https://github.com/Gian-Caparas/Tudlo.git
cd Tudlo
```

### 2. Create the Database

Start your MariaDB server and create an empty database named `tudlo`:

```sql
CREATE DATABASE IF NOT EXISTS tudlo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

On startup, Hibernate (`ddl-auto=update`) initializes the schema automatically, and `AdminBootstrapSeeder` provisions a default administrator account if the `user` table is empty.

### 3. Configure and Run the Backend

Generate a secure JWT secret (minimum 32 bytes) and start the Spring Boot API:

**Windows (PowerShell):**

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 48
$rng.GetBytes($bytes)
$env:APP_JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()

cd backend\tudlo
.\mvnw.cmd spring-boot:run
```

**macOS / Linux (Bash):**

```bash
export APP_JWT_SECRET="$(openssl rand -base64 48)"

cd backend/tudlo
./mvnw spring-boot:run
```

The backend API will start at `http://localhost:8080`.

### 4. Configure and Run the Frontend

```bash
cd frontend/tudlo
cp .env.example .env
npm install
npm run dev
```

The frontend application will start at `http://localhost:5173`.

### Default Bootstrap Account

When starting against an empty database, `AdminBootstrapSeeder` creates a single default `ADMIN` account:

| Role | User ID Number | Password |
|---|---|---|
| `ADMIN` | `2026-0001` | `admin123` |

> **Security Notice:** Override these values using `SEED_ADMIN_*` environment variables and change the default password immediately in any non-local environment. Once signed in as an admin, create `TEACHER` and `STUDENT` accounts via the **Users** management screen or `POST /api/users`.

---

## Configuration

### Backend Environment Variables

Defined in [`backend/tudlo/src/main/resources/application.properties`](backend/tudlo/src/main/resources/application.properties):

| Variable | Default | Description |
|---|---|---|
| `DB_USERNAME` | `root` | MariaDB username |
| `DB_PASSWORD` | *(empty)* | MariaDB password |
| `APP_JWT_SECRET` *(or `JWT_SECRET`)* | Development fallback | HS256 signing key (**must be at least 32 characters**; always set explicitly in production) |
| `APP_JWT_EXPIRATION_MS` *(or `JWT_EXPIRATION_MS`)* | `86400000` (24h) | JWT access token lifetime in milliseconds |
| `SEED_ADMIN_USER_ID` | `2026-0001` | Initial bootstrap admin user ID number |
| `SEED_ADMIN_PASSWORD` | `admin123` | Initial bootstrap admin password (hashed with BCrypt on seed) |
| `SEED_ADMIN_FIRST_NAME` | `System` | Initial bootstrap admin first name |
| `SEED_ADMIN_LAST_NAME` | `Administrator` | Initial bootstrap admin last name |

### Frontend Environment Variables

Defined in [`frontend/tudlo/.env.example`](frontend/tudlo/.env.example):

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api` | Base URL for backend REST API requests |

### CORS & Session Notes

- `SecurityConfig` permits local development origins `http://localhost:5173`, `http://localhost:3000`, and `http://127.0.0.1:5173`. Update `corsConfigurationSource()` before deploying to a custom domain.
- The frontend persists the authenticated session in `localStorage` (`tudlo_session`) to preserve login state across refreshes. For hardened production deployments, consider migrating to `HttpOnly`, `Secure`, `SameSite` cookies.

---

## Data Import & Sample Datasets

Tudlo supports importing class lists and academic data through two mechanisms:

1. **Excel Workbook Upload (`.xlsx` / `.xls`)**:
   - Endpoint: `POST /api/class-lists/import-excel` (`multipart/form-data`, form field `file`)
   - Powered by **Apache POI 5.3.0**
2. **Bulk JSON Import**:
   - Endpoint: `POST /api/class-lists/bulk-import` (`application/json`)

### Included Sample Datasets

The repository includes 10 pre-built Excel datasets under [`10_sample_subject_datasets/`](10_sample_subject_datasets/) for rapid testing and demos:

- `Application Development.xlsx`
- `Data Analytics.xlsx`
- `Data Structures and Algorithms.xlsx`
- `Database Management.xlsx`
- `Human Computer Interaction.xlsx`
- `Information Assurance and Security.xlsx`
- `Networking Fundamentals.xlsx`
- `Object Oriented Programming.xlsx`
- `Systems Analysis and Design.xlsx`
- `Web Development.xlsx`

---

## Security & Access Control

Tudlo uses **stateless JWT authentication** (`Authorization: Bearer <token>`) combined with **Role-Based Access Control (RBAC)** and **resource ownership policies** (`AccessPolicy`).

### Role Permissions Matrix

| Resource / Capability | `ADMIN` | `TEACHER` | `STUDENT` |
|---|---|---|---|
| Authentication (`POST /api/auth/login`, `GET /api/auth/me`) | Full | Full | Full |
| User Management (`/api/users`) | Full CRUD | No access | No access |
| Sections (`GET /api/sections`) | Full CRUD | Read + Write | Read only |
| Subject Offerings (`/api/offerings`) | Full CRUD | CRUD on owned offerings | Read enrolled offerings |
| Subjects & Class Lists (`/api/subjects`, `/api/class-lists`) | Full CRUD | CRUD on owned offerings | Read own class list |
| Assessments, Activities & Scores | Full CRUD | CRUD on owned offerings | Read own records & enrolled assessments |
| Learning Gaps & Heatmaps (`/api/learning-gaps`) | Full access | Full access on owned offerings | Read own learning gaps |
| Progress Analytics (`/api/my-progress`) | Full access | Full access on owned offerings | Read own progress & summary |

- Unauthorized requests return structured JSON `401 Unauthorized` responses; insufficient role or ownership violations return `403 Forbidden`.

---

## API Reference

All endpoints are prefixed with `/api`. Protected endpoints require the `Authorization: Bearer <token>` header.

### Authentication & Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticate with `userIdNumber` and `password`; returns JWT and user profile |
| `GET` | `/api/auth/me` | Authenticated | Return the currently authenticated user's profile |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/users` | `ADMIN` | List, create, update, and delete user accounts |

### Academic Structure & Class Lists

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/sections`, `/api/sections/{id}` | Authenticated / `TEACHER`, `ADMIN` | List, view, and create class sections |
| `GET` / `POST` / `DELETE` | `/api/offerings`, `/api/offerings/{offeringId}`, `/api/offerings/teacher/{teacherId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Manage subject offerings |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/subjects`, `/api/subjects/teacher/{teacherId}` | `TEACHER`, `ADMIN` | Manage subjects |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/class-lists`, `/api/class-lists/offering/{offeringId}`, `/api/class-lists/student/{studentId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Manage class enrollments |
| `POST` | `/api/class-lists/bulk-import` | `TEACHER`, `ADMIN` | Bulk import class list entries via JSON |
| `POST` | `/api/class-lists/import-excel` | `TEACHER`, `ADMIN` | Import class list data from `.xlsx` / `.xls` |

### Assessments, Activities & Scores

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` / `POST` / `PUT` / `DELETE` | `/api/assessments`, `/api/assessments/offering/{offeringId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Manage assessments per offering |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/activities`, `/api/activities/offering/{offeringId}`, `/api/activities/student/{studentId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Manage learning activities |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/scores`, `/api/scores/offering/{offeringId}`, `/api/scores/student/{studentId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Record and query student scores |

### Learning Gaps & Progress Analytics

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/learning-gaps/offering/{offeringId}` | `TEACHER`, `ADMIN` | Retrieve learning gaps for an offering |
| `GET` | `/api/learning-gaps/heatmap/offering/{offeringId}` | `TEACHER`, `ADMIN` | Retrieve topic performance heatmap data |
| `GET` | `/api/learning-gaps/at-risk/teacher/{teacherId}` | `TEACHER`, `ADMIN` | List at-risk students across a teacher's offerings |
| `GET` | `/api/learning-gaps/at-risk/offering/{offeringId}` | `TEACHER`, `ADMIN` | List at-risk students for a specific offering |
| `GET` | `/api/learning-gaps/student/{studentId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Retrieve learning gaps for a student |
| `POST` | `/api/learning-gaps/calculate` | `TEACHER`, `ADMIN` | Trigger learning-gap recalculation |
| `GET` | `/api/my-progress/student/{studentId}` | `STUDENT`* / `TEACHER`, `ADMIN` | Retrieve detailed student progress records |
| `GET` | `/api/my-progress/student/{studentId}/summary` | `STUDENT`* / `TEACHER`, `ADMIN` | Retrieve aggregated student progress summary |
| `GET` | `/api/my-progress/offering/{offeringId}` | `TEACHER`, `ADMIN` | Retrieve progress records for an offering |
| `POST` | `/api/my-progress/calculate` | `TEACHER`, `ADMIN` | Trigger progress recalculation |

*\*`STUDENT` access is strictly scoped to their own student ID and enrolled offerings.*

### Quick API Smoke Test

```bash
# 1. Authenticate and capture token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"userIdNumber":"2026-0001","password":"admin123"}' | jq -r '.token')

# 2. Verify authenticated session
curl -s http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## Testing & Verification

### Backend Tests

The backend test suite uses **JUnit 5**, **Mockito**, **Spring Security Test**, and an **H2** in-memory database covering context loading, authentication flows, RBAC & resource ownership enforcement, JPA schema mappings, admin bootstrap seeding, global exception handling, and user service logic.

```bash
cd backend/tudlo
./mvnw test          # macOS / Linux
# .\mvnw.cmd test    # Windows PowerShell
```

### Frontend Checks

```bash
cd frontend/tudlo
npm run lint         # ESLint static analysis
npm run build        # Production Vite bundle verification
```

---

## Contributing & Git Workflow

Contributions are welcome! Please follow the repository workflow:

1. **Branching Strategy**:
   - `main` — stable, release-ready code
   - `development` — active integration branch
   - `feature/<module>-<description>` — feature or bugfix branches
2. **Pull Requests**:
   - Target `development` for feature work and include a clear summary of changes.
   - Ensure backend tests (`mvnw test`) and frontend checks (`npm run lint && npm run build`) pass before requesting review.
3. **Commit Style**:
   - Use concise, imperative commit messages (e.g., `Add Excel import validation for subject offerings`).

---

## Academic Context & Team

Developed as a capstone/course project for **CSIT321 – Applications Development and Emerging Technology** and **CSIT340 – Industry Elective** at **Cebu Institute of Technology – University (College of Computer Studies)** by **Team Groufings**.

| Member | Role | GitHub |
|---|---|---|
| **Gian Joebert B. Caparas** | Full-Stack Developer & Team Lead | [@Gian-Caparas](https://github.com/Gian-Caparas) |
| **Melody Ness B. Ecarma** | Frontend Developer | [@melodyecarma](https://github.com/melodyecarma) |
| **Laurence Andrey M. Baraga** | Backend Developer | [@laurencebaraga](https://github.com/laurencebaraga) |

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
