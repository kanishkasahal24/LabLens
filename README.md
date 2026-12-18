# LabLens

**Understand your blood reports, finally.**

LabLens is a full-stack MERN application that simplifies the interpretation of laboratory reports. Patients can upload blood test PDFs or images, extract biomarkers automatically, compare results against reference ranges, and explore health scores, historical trends, and plain-language health insights.

The platform also enables secure doctor-patient connectivity, allowing patients to share their reports with linked doctors for review.

**Live Application:** [https://lablens.duckdns.org](https://lablens.duckdns.org)

> **Disclaimer:** LabLens is an academic learning project. It is not a medical device and does not replace professional medical advice, diagnosis, or treatment.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [How It Works](#how-it-works)
- [Deployment Architecture](#deployment-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Accounts and Sample Reports](#demo-accounts-and-sample-reports)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Security](#security)

---

## Features

### Patient Features

- Upload laboratory reports in PDF or image format (up to 10 MB).
- Extract text from standard PDFs and use OCR for scanned documents.
- Automatically identify biomarkers with an editable review step before saving.
- Classify biomarker values as normal, low, or high, with severity levels.
- Generate a health score ranging from 0 to 100 for each report.
- View all uploaded reports through a centralized dashboard.
- Explore detailed report analysis and compare reports.
- Track biomarker changes over time using trend charts.
- Receive health advisories based on the latest report.
- Access a biomarker reference guide with ranges based on age and sex.
- Maintain a personal profile containing age, sex, height, weight, blood group, and lifestyle information.

### Doctor Features

- Generate a unique doctor code (e.g., `DOC-A1B2C3`) for patient linking.
- Accept or revoke patient link requests.
- View a dashboard of linked patients.
- Access linked patients' reports and biomarker trends.
- Access patient information only while the doctor-patient link is active.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Recharts, Lucide Icons |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| File Handling | Multer, pdf-parse, Tesseract.js |
| Security | express-rate-limit, CORS |
| Containerization | Docker, Docker Compose |
| Web Server / Reverse Proxy | Nginx |
| Cloud Hosting | AWS EC2 |
| Domain | DuckDNS |
| SSL / HTTPS | Let's Encrypt, Certbot |

---

## How It Works

### Application Architecture

```mermaid
flowchart LR
    A["React Frontend"] -->|"Axios + JWT"| B["Express Backend"]
    B -->|"Mongoose"| C[("MongoDB")]
    B --> D["PDF Parser and OCR"]
    B --> E["Analysis Engine"]
```

### Application Workflow

1. The React frontend communicates with the backend through a centralized Axios instance (`client/src/api/axios.js`), which attaches the JWT to authenticated requests.
2. Incoming requests pass through the appropriate routes and middleware, including authentication, role-based authorization, and upload handling.
3. Controllers interact with MongoDB through Mongoose models and use utility functions for report parsing, biomarker extraction, and analysis.
4. The backend returns JSON responses, which the frontend uses to render dashboards, reports, and visualizations.

**Report Processing:**

Reports are uploaded through `POST /api/reports/upload-pdf`. The backend extracts text, identifies biomarkers, and returns the extracted values for user review. Once confirmed, the report is saved through `POST /api/reports`.

Biomarker statuses, severity levels, and health scores are recalculated on the server rather than being trusted from the client.

**Health Score Calculation:**

The health score starts at 100. Points are deducted for abnormal biomarker values based on severity:

- Marked abnormality: 15 points
- Moderate abnormality: 10 points
- Mild abnormality: 5 points

The deductions are adjusted using body-system weights, and the final score is constrained to the range of 0–100.

---

## Deployment Architecture

LabLens is deployed on an AWS EC2 Ubuntu instance using Docker and Docker Compose.

### Production Architecture

```mermaid
flowchart TD
    A["User Browser"] -->|"HTTPS :443"| B["Nginx Frontend Container"]
    B -->|"React Static Files"| A
    B -->|"/api requests"| C["Express Backend Container"]
    C --> D[("MongoDB Container")]
    E["Let's Encrypt SSL Certificate"] --> B
    F["Docker Compose"] --> B
    F --> C
```

### Deployment Components

| Component | Responsibility |
|---|---|
| AWS EC2 | Hosts the production application |
| Docker | Containerizes the frontend and backend |
| Docker Compose | Manages application services |
| Nginx | Serves the frontend and reverse-proxies API requests |
| MongoDB | Stores application data using a persistent Docker volume |
| DuckDNS | Provides the application's domain name |
| Let's Encrypt | Provides SSL certificates for HTTPS |

### Deployment Configuration

The repository includes the following deployment files:

- `client/Dockerfile` – Builds the React application and serves the production build using Nginx.
- `server/Dockerfile` – Builds the Node.js backend container.
- `client/nginx.conf` – Configures frontend routing, HTTPS redirection, and API reverse proxying.
- `docker-compose.yml` – Defines and connects the frontend and backend services.
- `client/.dockerignore` and `server/.dockerignore` – Exclude unnecessary files and sensitive environment files from Docker build contexts.

MongoDB runs in a separate container with persistent volume storage.

**Production URL:** [https://lablens.duckdns.org](https://lablens.duckdns.org)

---

## Project Structure

```text
LabLens/
├── client/                         React frontend (Vite)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   └── src/
│       ├── api/                    Axios instance and API configuration
│       ├── context/                Authentication context
│       ├── components/             Reusable UI components
│       ├── pages/                  Application screens
│       └── App.jsx                 Application routes
│
├── server/                         Express backend
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── server.js                   Application entry point
│   ├── config/                     Database configuration
│   ├── routes/                     API route definitions
│   ├── controllers/                Request handling logic
│   ├── models/                     Mongoose schemas
│   ├── middleware/                 Authentication and error handling
│   ├── utils/                      Parsing and analysis utilities
│   ├── seed.js                     Database seeding
│   ├── seedData.js                 Initial reference data
│   ├── scripts/                    Utility scripts
│   └── tests/                      Unit tests
│
├── docker-compose.yml              Container orchestration
├── sample_*.pdf                    Sample laboratory reports
└── FUTURE_CHANGES_AND_ROADMAP.md
```

---

## Getting Started

### Prerequisites

- Node.js v18 or newer
- npm
- MongoDB connection string (optional)

Without a MongoDB connection string, the server uses a temporary in-memory database for development.

### 1. Clone the Repository

```bash
git clone https://github.com/kanishkasahal24/LabLens.git
cd LabLens
```

### 2. Set Up the Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The backend API runs at:

`http://localhost:5000`

### 3. Set Up the Frontend

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

### 4. Open the Application

Navigate to:

`http://localhost:5173`

> **Note:** If `MONGODB_URI` is empty, LabLens uses an in-memory MongoDB instance. Data is erased when the server restarts. Demo accounts and biomarker reference data are initialized again on startup. For persistent local development data, configure `MONGODB_URI` with a MongoDB connection string, such as a MongoDB Atlas cluster.

---

## Demo Accounts and Sample Reports

### Demo Credentials

| Role | Email | Password |
|---|---|---|
| Patient | `john@example.com` | `Password123!` |
| Doctor | `dr.jenkins@lablens.com` | `Password123!` |

### Sample Reports

The repository includes three sample laboratory reports that can be uploaded through the **Add Report** page:

- `sample_blood_report.pdf`
- `sample_cbc_thyroid_report.pdf`
- `sample_metabolic_diabetes_report.pdf`

---

## API Reference

All API routes are prefixed with `/api`.

Except for registration and login, endpoints require authentication through the following header:

```http
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create a patient or doctor account |
| POST | `/auth/login` | Authenticate and receive a JWT |
| GET | `/auth/me` | Retrieve the authenticated user |

### Profile

| Method | Endpoint | Description |
|---|---|---|
| GET | `/profile` | Retrieve the user's profile |
| PUT | `/profile` | Create or update the profile |

### Reports

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/reports` | Patient | List the patient's reports |
| GET | `/reports/:id/analysis` | Patient, linked doctor | Retrieve report analysis, score breakdown, and advice |
| GET | `/reports/advisory/latest` | Patient | Retrieve advice based on the latest report |
| GET | `/reports/trends/all` | Patient | Retrieve historical biomarker trends |
| GET | `/reports/references/all` | Any | Retrieve biomarker reference ranges |
| POST | `/reports/upload-pdf` | Patient | Upload a PDF or image and extract biomarkers |
| POST | `/reports` | Patient | Save a reviewed report |
| DELETE | `/reports/:id` | Patient | Delete a report |

