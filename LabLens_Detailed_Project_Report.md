# LabLens: Smart Blood Report Analyser and Clinical Trend Tracker

**Detailed Project Report**

**Submitted by:**
- Purva Renge – [Roll No. / Student ID]
- Kanishka Sahal – [Roll No. / Student ID]

**B.Tech Computer Engineering**
Third Year / Semester: V
Faculty: [Faculty Name / Dr. Shruti Javkar]
Academic Year: 2026–2027

**Mini Project: FSD-MERN Stack**
**GitHub Repository:** https://github.com/kanishkasahal24/LabLens

---

## Table of contents
1. Introduction
2. Requirements and Technology Stack
3. System Design
4. Application Design and Implementation
5. Testing and Results
6. GitHub and Deployment
7. Challenges and Individual Contributions
8. Conclusion and Future Scope
References

---

## List of figures
- **Figure 1:** LabLens System Architecture
- **Figure 2:** Patient Lab Report Processing and Doctor Collaboration Workflow
- **Figure 3:** LabLens Public Landing Page with Authenticated User Banner
- **Figure 4:** Smart Report Analysis View with 10-System Vitals Grid and Health Score
- **Figure 5:** Patient Onboarding and Profile Verification Interface (Compulsory Blood Group)
- **Figure 6:** MongoDB Collections and Document Schema in Database Explorer
- **Figure 7:** Side-by-Side Multi-Report Comparison Matrix (`/compare`)
- **Figure 8:** GitHub Repository Structure and Commit History

---

## List of tables
- **Table 1:** Users and Functional Requirements
- **Table 2:** Non-Functional Requirements
- **Table 3:** Consolidated MERN Technology Stack
- **Table 4:** Application Functional Modules
- **Table 5:** MongoDB Collections, Important Fields, and Schema Purpose
- **Table 6:** Implemented REST API Endpoints
- **Table 7:** CRUD Operation Mapping (Frontend to Mongoose Operations)
- **Table 8:** Comprehensive Test Cases and Execution Status
- **Table 9:** Deployment and Repository Details
- **Table 10:** Technical Challenges Faced and Implemented Solutions
- **Table 11:** Individual Team Member Contributions

---

## 1. Introduction

### 1.1 Background
Laboratory blood tests are the cornerstone of modern preventive healthcare and clinical diagnosis, guiding up to 70% of medical decisions. Millions of diagnostic reports are issued daily by pathology laboratories containing vital biomarkers such as Hemoglobin, Fasting Blood Glucose, Lipid Profiles, and Thyroid-Stimulating Hormone. Despite their clinical ubiquity, standard laboratory reports are formatted almost exclusively for healthcare specialists. They present diagnostic values as cryptic numerical data alongside reference intervals, leaving patients overwhelmed, anxious, and ill-equipped to interpret their own physiological status.

Furthermore, patients frequently face the challenge of fragmented diagnostic history. Blood reports taken across different laboratories, dates, and hospital networks remain scattered across physical papers or siloed digital PDF files. This fragmentation prevents patients and attending general physicians from observing biomarker trajectories over time—such as a gradual rise in fasting blood glucose or subtle kidney creatinine elevation—which are far more clinically telling than isolated point-in-time snapshots.

To resolve these barriers, LabLens provides an end-to-end full-stack web application designed to democratize medical literacy while preserving clinical accuracy. LabLens transforms raw laboratory data (uploaded as digital PDFs or captured images) into an intuitive, interactive health dashboard. It classifies results, aggregates an overarching Health Score (0–100), maps biomarker integrity across 10 vital physiological body systems, renders longitudinal trend charts, produces tailored dietary/lifestyle advisories, and provides a permission-controlled physician collaboration channel.

### 1.2 Problem Statement
Conventional diagnostic workflows present significant usability and coordination problems for both patients and clinicians:
1. **For Patients:** Diagnostic lab sheets are laden with medical jargon and dense numerical tables without actionable context. Patients cannot discern whether an "out-of-range" marker represents an urgent risk or an insignificant variance, nor do they have a unified system to view longitudinal trends across sequential blood tests.
2. **For Physicians:** Consultations are hindered when patients bring disjointed paper records from varying diagnostic laboratories with differing reference intervals. Physicians lack an immediate, chronological overview of a patient's historical trends and risk indicators prior to consultation.

The problem addressed by this project is the absence of an integrated, responsive web application that automatically extracts biomarkers from unstructured documents, benchmarks values against age- and sex-adjusted physiological thresholds, visualizes historical trends, and allows bidirectional doctor-patient record sharing with strict privacy controls.

### 1.3 Proposed Solution
LabLens is an integrated Full-Stack MERN application designed with two distinct, role-based workflows (Patient and Physician):

- **Patient Workflow:** Patients register, establish a comprehensive baseline physiological profile (mandatory biological sex, age, height, weight, and blood group), and upload lab reports via an intelligent PDF/Image ingestion dropzone. The application reads embedded text from digital PDFs (`pdf-parse`) and automatically activates Optical Character Recognition (`tesseract.js`) for scanned lab printouts or photos. Values are benchmarked against an authoritative `ParameterReference` database, populating an editable confirmation draft. Upon confirmation, LabLens calculates a composite Health Score, updates a 10-System Body Vitals Grid (Cardiovascular, Metabolic, Renal, Hematological, etc.), computes biomarker severity, provides rule-based dietary Do's and Don'ts, and plots longitudinal trend trajectories using Recharts. Patients can link their records to a licensed physician using a unique Doctor Code and retain full autonomy to revoke access at any time.
- **Physician Workflow:** Licensed medical practitioners register with verified license credentials and receive a unique Doctor Code (e.g., `DOC-A1B2C3`). Doctors manage incoming patient authorization requests, view a patient roster sorted by abnormal risk flags, and access read-only clinical summaries, sequential report histories, and side-by-side comparison matrices prior to clinical appointments.

The frontend is built using React 18, Vite, React Router, and Lucide React. The backend is implemented with Node.js and Express.js, providing RESTful endpoints secured by JWT authentication and granular role-based authorization middleware. MongoDB and Mongoose provide relational document modelling with embedded subdocuments, indexed references, and strict schema validation.

### 1.4 Objectives and Scope
**Project Objectives:**
1. Develop an intelligent document ingestion pipeline that extracts laboratory biomarkers from digital PDFs and image-only scans using local parsing and OCR fallback.
2. Build an algorithmic clinical scoring engine that benchmarks measured biomarkers against age- and sex-stratified normal ranges, calculates severity levels (mild, moderate, marked), and computes a composite Health Score (0–100).
3. Engineer interactive analytical interfaces, including a 10-system body vitals grid, multi-report longitudinal Recharts trend graphs, and side-by-side comparison matrices (`/compare`).
4. Implement a dedicated, algorithmically driven Health Advisory module (`/advisory`) offering categorized nutritional Do's and Don'ts, BMI evaluation, and follow-up retesting schedules.
5. Create a secure, bidirectional Doctor-Patient linking architecture based on unique physician codes, ensuring strict data privacy and immediate authorization revocation.
6. Design a responsive, accessible user experience featuring a public landing page with authenticated session banners, multi-step onboarding, and biomarker literacy guides.

**Project Scope:**
- **In Scope:** Role-based authentication (Patient and Doctor); multi-step physiological onboarding; compulsory blood group tracking; PDF text extraction and image OCR parsing; algorithmic health scoring and 10-system vitals evaluation; multi-parameter historical trend charts; side-by-side report comparison matrix; interactive biomarker encyclopedia (`/guide`); doctor-patient linking and request management; complete Mongoose CRUD workflows; and comprehensive unit test coverage.
- **Out of Scope:** Direct Electronic Health Record (EHR) HL7/FHIR hospital server integration; commercial telemedicine video calling; automated pharmaceutical prescription ordering; payment gateway processing; and formal diagnostic certifications (LabLens is strictly designed as an informational health literacy tool).

---

## 2. Requirements and Technology Stack

### 2.1 Users and Functional Requirements

| ID | User / Function | Description |
|---|---|---|
| **FR1** | **Role-Based Authentication & Session Management** | Patients and doctors register with role-specific fields (e.g., doctors supply medical license numbers; patients specify full name). System hashes passwords via `bcryptjs`, issues signed JSON Web Tokens (JWT), and returns account role and profile completion state. |
| **FR2** | **Patient Profile & Physiological Onboarding** | Multi-step onboarding capturing age, biological sex, height, weight, lifestyle habits, and compulsory blood group (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`). Data is validated server-side and contextualizes reference intervals. |
| **FR3** | **Multimodal PDF & OCR Report Ingestion** | Patients upload blood reports in PDF, PNG, JPG, or WEBP format. Server attempts stream parsing via `pdf-parse` and falls back automatically to `tesseract.js` OCR for scanned documents. Discovered biomarkers are mapped to canonical references and returned in an editable verification table. |
| **FR4** | **Smart Report Analysis & Health Scoring** | Computes composite Health Score (0–100) based on biomarker deviance, evaluates severity (Normal, Mild, Moderate, Marked), categorizes results into clinical panels (Lipid, CBC, LFT, KFT, Thyroid, Glucose), and generates a 10-system body vitals overview. |
| **FR5** | **Longitudinal Trends & Report Comparison Matrix** | Tracks any biomarker chronologically across multiple historical reports using Recharts with baseline reference bands. The `/compare` feature allows dual- or triple-report side-by-side analysis computing delta percentages and improvement indicators. |
| **FR6** | **Personalised Health Advisory** | Algorithmically generates dietary recommendations (Do's and Don'ts), BMI metabolic categorization, and recommended repeat test frequencies based on active biomarker concerns. |
| **FR7** | **Doctor-Patient Linking & Clinical Triage** | Doctors receive unique alphanumeric Doctor Codes. Patients initiate link requests; doctors review, approve, or reject requests via `/doctor/requests`. Approved doctors view linked patient rosters (triage-sorted by abnormal status) and review patient records in a read-only capacity. |
| **FR8** | **Interactive Biomarker Encyclopedia** | Public and in-app biomarker guide (`/guide`) allowing keyword search and panel filtering (Metabolic, Liver, Kidney, Thyroid, Blood Count) explaining physiological roles and clinical implications. |

### 2.2 Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Usability** | Clean, accessible user interface adhering to teal-and-white clinical palettes, soft-radius cards, clear typography, and responsive layouts across mobile (360px), tablet (768px), and desktop (1280px) displays without horizontal scrolling. |
| **Performance** | Digital PDF parsing and biomarker extraction complete in < 1.5 seconds; OCR processing completes in < 5 seconds; API response times for report retrieval and analytical queries remain under 200 ms. |
| **Reliability** | Atomic Mongoose queries and robust schema constraints prevent orphaned link records or invalid biomarker states; server gracefully falls back to in-memory MongoDB in local development when remote URI is absent. |
| **Security** | Passwords salted and hashed with `bcryptjs` (salt rounds: 10); stateless JWT tokens with expiration; strict route authorization middleware (`requireRole`, `canAccessReport`); defense against NoSQL injection; CORS whitelisting; and request rate limiting on authentication routes. |
| **Maintainability** | Modular separation of concerns following MVC architecture: controllers, models, middleware, route handlers, and utility analysis engines are decoupled; frontend is organized into modular reusable components and custom hooks. |

### 2.3 MERN Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 + Vite | Component-based single-page application framework and rapid build tooling. |
| **Routing / Icons** | React Router v6 + Lucide React | Declarative client-side routing, protected route wrappers, and medical iconography. |
| **Data Visualization** | Recharts | Responsive SVG charts for longitudinal biomarker trends and normal range bands. |
| **HTTP Client** | Axios | Promise-based HTTP client with request interceptors for automatic JWT bearer token attachment. |
| **Backend** | Node.js + Express.js | Event-driven runtime and RESTful API framework handling routing, business logic, and analysis. |
| **Database & ODM** | MongoDB + Mongoose ODM | Document-oriented NoSQL database providing strictly typed schemas, embedded documents, and relational population. |
| **Auth & Security** | JWT + bcryptjs + express-rate-limit | Stateless session authentication, cryptographic password hashing, and brute-force protection. |
| **Document Processing** | Multer + pdf-parse + Tesseract.js | In-memory multipart file ingestion, digital PDF text extraction, and OCR image text recognition. |
| **Testing & Tooling** | Node Assert / Custom Test Suite | Automated backend unit testing covering scoring algorithms, security filters, and access matrices. |
| **Version Control** | Git + GitHub | Distributed source code versioning, branch management, and collaborative integration. |

---

## 3. System Design

### 3.1 System Architecture

The LabLens architecture follows a decoupled three-tier client-server structure:

```
+-------------------------------------------------------------------------+
|                              CLIENT TIER                                |
|   React 18 Single Page Application (Vite Build)                         |
|   - Public Landing Page (with session greeting: "Hello, User")          |
|   - Role-Based Portals: Patient Dashboard & Doctor Patient Roster       |
|   - Analytical Modules: Report Detail, Trends, Compare, Advisory, Guide |
|   - Axios HTTP Client with JWT Authorization Interceptor                |
+------------------------------------+------------------------------------+
                                     |
                                     | HTTPS / JSON Requests
                                     | (JWT Bearer Token in Header)
                                     v
+------------------------------------+------------------------------------+
|                              SERVER TIER                                |
|   Node.js & Express.js REST API                                         |
|   - Security Layer: CORS, Rate Limiting, Error Handling                 |
|   - Auth & Access Middleware: `protect`, `requireRole`, `canAccessReport` |
|   - Multer Ingestion & Parsing Engine: `pdf-parse` + `tesseract.js` OCR |
|   - Clinical Analysis Engine: Health Scoring, Severity, Vitals Grid     |
+------------------------------------+------------------------------------+
                                     |
                                     | Mongoose ODM / Driver Queries
                                     v
+------------------------------------+------------------------------------+
|                             DATABASE TIER                               |
|   MongoDB Database (Collections & Schemas)                              |
|   - users: Accounts, roles (patient/doctor), hashed credentials         |
|   - patientprofiles / doctorprofiles: Clinical vitals, license numbers  |
|   - reports: Subdocument biomarkers, panels, overall health scores      |
|   - links: Compound indexed doctor-patient permission records           |
|   - parameterreferences: Seeded canonical biomarker normal ranges       |
+-------------------------------------------------------------------------+
```

*Figure 1: LabLens System Architecture*

Client requests travel through Express middleware where authentication tokens are decoded. Route handlers enforce role-based permissions (`patient` vs `doctor`) and ownership checks (`canAccessReport`) before interacting with MongoDB through Mongoose models.

### 3.2 Modules and Workflow

| Module | Main Functions |
|---|---|
| **Authentication & Role Management** | Registration with role selection (`patient` or `doctor`), credential validation, password hashing, JWT generation, session persistence, and role-based route gating. |
| **Patient Onboarding & Profile Verification** | Multi-step personal, anthropometric, and lifestyle setup; mandatory validation for biological sex, age, height, weight, and blood group. |
| **Document Ingestion & OCR Extraction** | Multipart file upload, digital PDF stream extraction, OCR fallback for scanned images, heuristic metadata discovery (lab name, test date), and canonical biomarker matching. |
| **Smart Clinical Analysis & Scoring** | Comparison of biomarker values against reference ranges, severity determination, calculation of composite Health Score, and aggregation into a 10-system body vitals overview. |
| **Longitudinal Trends & Multi-Report Compare** | Historical time-series mapping of biomarkers across sequential tests via Recharts; side-by-side multi-report delta analysis (`/compare`). |
| **Personalised Health Advisory** | Metabolic/BMI classification, actionable nutritional Do's and Don'ts, and follow-up screening frequency recommendations (`/advisory`). |
| **Doctor Portal & Patient Linking** | Unique Doctor Code generation, link request dispatch and approval/rejection lifecycle, triage-sorted patient rosters, and read-only clinical inspection. |
| **Biomarker Encyclopedia** | Searchable public and authenticated dictionary of clinical laboratory markers with panel filters and lay-language explanations. |

```
[Patient Ingestion Workflow]
User Uploads PDF/Image --> Multer (Buffer) --> Digital Text Extraction (pdf-parse)
                                                    |
                                    [Empty / Scanned Image?]
                                         /            \
                                      (Yes)           (No)
                                       /                \
                             Tesseract.js OCR      Raw Text Extracted
                                       \                /
                                  Match against ParameterReference
                                                |
                                    Generate Editable Preview Draft
                                                |
                                Patient Reviews & Submits Report
                                                |
                           Clinical Analysis Engine Calculates:
                     - Health Score (0-100)      - 10-System Vitals Grid
                     - Severity Classification   - Personalized Advisory
                                                |
                           Persisted to MongoDB `reports` Collection
                                                |
                      Doctor with ACTIVE Link Reviews Patient Analysis
```

*Figure 2: Patient Lab Report Processing and Doctor Collaboration Workflow*

### 3.3 Database Design

```
+-----------------------------------+        +-----------------------------------+
|               users               | 1    1 |          patientprofiles          |
+-----------------------------------+--------+-----------------------------------+
| _id: ObjectId (PK)                |        | _id: ObjectId (PK)                |
| name: String                      |        | user: ObjectId (FK -> users)      |
| email: String (Unique)            |        | fullName: String                  |
| password: String (Hashed)         |        | dateOfBirth: Date                 |
| role: 'patient' | 'doctor'        |        | sex: 'male'|'female'|'other'      |
| profileCompleted: Boolean         |        | heightCm: Number, weightKg: Number|
| doctorCode: String (Sparse Unique)|        | bloodGroup: Enum (Compulsory)     |
| createdAt, updatedAt              |        | physicalActivity, smoking, alcohol|
+-----------------+-----------------+        +-----------------------------------+
                  | 1
                  |
                  | 1                        +-----------------------------------+
                  +--------------------------+          doctorprofiles           |
                  |                          +-----------------------------------+
                  |                          | _id: ObjectId (PK)                |
                  |                          | user: ObjectId (FK -> users)      |
                  |                          | licenseNumber: String             |
                  |                          | specialisation: String            |
                  |                          | clinic: String                    |
                  |                          +-----------------------------------+
                  |
                  | 1 (doctor / patient)
                  v
+-----------------------------------+        +-----------------------------------+
|               links               |        |              reports              |
+-----------------------------------+        +-----------------------------------+
| _id: ObjectId (PK)                |        | _id: ObjectId (PK)                |
| doctor: ObjectId (FK -> users)    |        | user: ObjectId (FK -> users)      |
| patient: ObjectId (FK -> users)   |        | labName: String                   |
| status: 'pending'|'active'|...    |        | testDate, collectionDate: Date    |
| [Compound Index: doctor + patient]|        | overallStatus: 'Normal'|'Abnormal'|
+-----------------------------------+        | healthScore: Number (0-100)       |
                                             | parameters: [ {                   |
                                             |   name, panel, resultType,        |
+-----------------------------------+        |   value, textValue, unit,         |
|        parameterreferences        |        |   normalRangeLow, normalRangeHigh,|
+-----------------------------------+        |   status, severity                |
| _id: ObjectId (PK)                |        | } ]                               |
| canonicalName: String (Unique)    |        +-----------------------------------+
| aliases: [String]                 |
| panel, bodySystem, unit: String   |
| range: { low: Number, high: Num } |
| impact, howToImprove: String      |
+-----------------------------------+
```

*Figure 4: Database Design and Entity Relationships*

| Collection | Important Fields | Purpose |
|---|---|---|
| `users` | `_id`, `name`, `email`, `password`, `role`, `profileCompleted`, `doctorCode` | Manages base user credentials, role segregation, and unique physician identification codes. |
| `patientprofiles` | `_id`, `user`, `fullName`, `dateOfBirth`, `sex`, `heightCm`, `weightKg`, `bloodGroup`, `lifestyle` | Stores physiological baselines; enforces compulsory blood group and enables age/sex-stratified normal range mapping. |
| `doctorprofiles` | `_id`, `user`, `licenseNumber`, `specialisation`, `clinic` | Stores certified physician credentials and institutional affiliations. |
| `links` | `_id`, `doctor`, `patient`, `status`, `createdAt`, `updatedAt` | Tracks doctor-patient data sharing permissions; compound unique index on `{ doctor, patient }` prevents duplicate requests. |
| `reports` | `_id`, `user`, `labName`, `testDate`, `healthScore`, `overallStatus`, `parameters` (subdocument array) | Stores complete blood report entries, extracted biomarker values, reference boundaries, and computed health scores. |
| `parameterreferences` | `_id`, `canonicalName`, `aliases`, `panel`, `bodySystem`, `unit`, `range`, `impact`, `howToImprove` | Comprehensive clinical reference dictionary used for matching raw text tokens and retrieving contextual explanations. |

### 3.4 API Design

| Method | Endpoint | Purpose | Access Control |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new patient or doctor account | Public |
| `POST` | `/api/auth/login` | Authenticate user credentials and issue signed JWT | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user context and profile completion status | Authenticated |
| `GET` | `/api/profile` | Retrieve personal profile (PatientProfile or DoctorProfile) | Authenticated |
| `PUT` | `/api/profile` | Create or update personal physiological/clinical profile | Authenticated |
| `GET` | `/api/doctors/:code` | Query doctor details by public doctorCode | Patient |
| `POST` | `/api/links` | Dispatch a link request to a doctor via doctorCode | Patient |
| `GET` | `/api/links` | Retrieve incoming link requests for logged-in physician | Doctor |
| `PATCH` | `/api/links/:id` | Accept or reject an incoming patient link request | Doctor |
| `DELETE` | `/api/links/:id` | Terminate/revoke an existing doctor-patient link | Patient / Doctor |
| `GET` | `/api/patients` | Retrieve list of linked patients with abnormal summary indicators | Doctor |
| `GET` | `/api/patients/:id` | Retrieve clinical summary and reports of a linked patient | Doctor |
| `POST` | `/api/reports/upload-pdf` | Upload and extract biomarkers from PDF/image via OCR | Patient |
| `POST` | `/api/reports` | Save validated blood report and compute health score | Patient |
| `GET` | `/api/reports` | Retrieve historical reports list (scoped to patient or linked doctor) | Authenticated |
| `GET` | `/api/reports/:id` | Retrieve single report details | Authenticated (`canAccessReport`) |
| `GET` | `/api/reports/:id/analysis` | Retrieve complete smart analysis (score, vitals, advisory, delta) | Authenticated (`canAccessReport`) |
| `GET` | `/api/reports/advisory/latest` | Retrieve latest personalized dietary/retest health advisory | Authenticated |
| `GET` | `/api/reports/compare` | Compare 2 or 3 reports side-by-side with delta metrics | Authenticated |
| `GET` | `/api/reports/trends/all` | Retrieve time-series biomarker data for trend graphs | Authenticated |
| `GET` | `/api/reports/references/all`| Query canonical biomarker database with search & panel filters | Authenticated |
| `DELETE`| `/api/reports/:id` | Remove a personal blood test report | Patient (Owner only) |

---

## 4. Application Design and Implementation

### 4.1 User Interface and Navigation
The LabLens frontend is structured around clarity, medical reassurance, and responsive usability:
1. **Public Landing Page (`/`):** A welcoming hero section highlighting platform capabilities, security assurances, and how-it-works timelines. If visited by an authenticated user, the navigation header dynamically displays a friendly greeting (`Hello, [Name]`), an account avatar, and direct portal access shortcuts.
2. **Navigation Bar (`Navbar.jsx`):** A responsive top navigation bar featuring crisp vector icons from Lucide React (`Dashboard`, `Add Report`, `Trends`, `Compare`, `Advisory`, `Guide`, `Profile`). Sizing rules and flex constraints ensure icons retain a legible, uniform appearance across all viewport widths. On mobile viewports, an accessible slide-out drawer menu provides complete navigation.
3. **Smart Report Analysis Page (`ReportDetailPage.jsx`):** Renders a prominent circular SVG Health Score gauge (0–100), a 10-System Body Vitals Grid with color-coded badges (Green: "Looks Good", Red: "Concern"), prioritized Critical Findings callouts with "Why it matters" and "How to improve" insights, and an organized panel-by-panel breakdown.
4. **Side-by-Side Comparison Matrix (`ComparePage.jsx`):** Enables selection of baseline and follow-up reports to display absolute and percentage biomarker variances, color-coded directional trend arrows, and clinical improvement flags.

### 4.2 Frontend Implementation
The frontend is constructed using React 18, bundled with Vite for near-instant hot module replacement:
- **State Management & Authentication (`AuthContext.jsx`):** Manages user authentication, JWT decoding, role tracking, and profile completion states across the application tree. An Axios interceptor automatically attaches the `Authorization: Bearer <token>` header to outgoing HTTP requests and handles automatic logout on 401 Unauthorized responses.
- **Protected Routing (`ProtectedRoute.jsx`):** Evaluates authentication status and role access. Non-onboarded patients are seamlessly redirected to `/onboarding`, while role-restricted pages (e.g., `/doctor` vs `/dashboard`) prevent cross-role boundary traversal.
- **Form Handling & Reactive Validation:** Multi-step forms in `OnboardingPage.jsx` and `AddReportPage.jsx` utilize local state machines to enforce input validation before network submission. Biomarker rows provide dynamic autocompletion, real-time reference range display, and immediate physiological validation.
- **Data Visualization (`Recharts`):** Employs `<ResponsiveContainer>`, `<LineChart>`, `<Line>`, `<ReferenceLine>`, and custom tooltip components in `TrendsPage.jsx` and `Hero.jsx` to illustrate longitudinal biomarker changes with normal clinical boundary bands.

### 4.3 Backend and API Implementation
The backend is powered by Node.js and Express.js, adopting a clean MVC (Model-View-Controller) structure:
- **Server Initialization (`server.js`):** Boots the Express server, establishes persistent MongoDB connections through Mongoose, mounts CORS security whitelisting, parses JSON payloads up to 10MB, and registers API route modules.
- **Authorization & Security Middleware (`authMiddleware.js`, `accessControl.js`):**
  - `protect`: Verifies JWT signatures using the server secret key, rejecting malformed, expired, or missing tokens with HTTP 401.
  - `requireRole(...roles)`: Restricts endpoints to authorized roles (e.g., ensuring only patients can upload reports and only doctors can approve patient link requests).
  - `requireProfile`: Guards clinical routes, redirecting un-onboarded patients to complete their medical profile.
  - `canAccessReport(user, report)`: Core security helper verifying report access: permits access if the user owns the report, or if the user is a doctor possessing an active `Link` record targeting the report's owner.
- **Multimodal Document Extraction (`pdfParser.js`, `uploadMiddleware.js`):** Multer ingests files directly into memory buffers to avoid disk bloat. The parser reads digital PDF streams using `pdf-parse`; if the document is an image scan, it seamlessly routes the buffer through `tesseract.js` OCR to extract text strings, discover clinical metadata, and match biomarkers against canonical parameters.

### 4.4 Database and CRUD Implementation

| CRUD Operation | Frontend Action | Backend Controller & Database Action |
|---|---|---|
| **Create** | Patient submits new blood report or uploads PDF via `AddReportPage` | `POST /api/reports` validates biomarker array, calculates Health Score, and executes `Report.create()` via Mongoose. |
| **Read** | Patient views dashboard or doctor inspects linked patient list | `GET /api/reports` and `GET /api/patients` execute `Report.find({ user })` and `Link.find({ doctor, status: 'active' }).populate('patient')`. |
| **Update** | Patient updates medical details in `ProfilePage` or Doctor accepts link | `PUT /api/profile` and `PATCH /api/links/:id` execute `PatientProfile.findOneAndUpdate()` and `Link.findByIdAndUpdate()`. |
| **Delete** | Patient removes an outdated report or either party revokes link | `DELETE /api/reports/:id` and `DELETE /api/links/:id` execute `Report.findOneAndDelete()` and `Link.findByIdAndDelete()`. |

### 4.5 Validation and Error Handling
The application incorporates defensive validation at both frontend and backend boundaries:
1. **Compulsory Blood Group Validation:** If an onboarding patient fails to select a valid blood group (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), the client displays an inline validation message, and the backend schema rejects the payload with HTTP 400 (`"Blood group is compulsory"`).
2. **Biological & Temporal Bounds:** Date of birth is validated to ensure it cannot reside in the future. Height (30–300 cm) and weight (2–500 kg) boundaries prevent division-by-zero or `NaN` anomalies during BMI calculation.
3. **Clinical Access Violations:** If a doctor attempts to access an unlinked patient's report by guessing an `ObjectId` in `/api/reports/:id`, the `canAccessReport` helper returns `false`, prompting an immediate HTTP 403 Forbidden response.
4. **Centralized Error Middleware (`errorMiddleware.js`):** Intercepts unhandled operational errors, Mongoose validation exceptions, and duplicate key errors (code 11000), returning clean JSON error payloads while masking sensitive internal stack traces in production.

---

## 5. Testing and Results

### 5.1 Testing Approach
Quality assurance was conducted using a multi-tiered verification methodology:
1. **Automated Unit Testing (`server/tests/unit.test.js`):** Evaluated algorithmic scoring routines, severity classification boundaries, status determinations, text parameter evaluations, metadata extraction, and permission access controls.
2. **REST API Verification:** Systematically exercised authentication, document upload, report query, and linking endpoints using Postman and Thunder Client across positive, negative, and edge-case inputs.
3. **End-to-End Integration Testing:** Executed in the browser across complete role lifecycles: patient registration -> onboarding completion -> PDF upload -> biomarker extraction -> report verification -> doctor linking -> physician triage review -> link revocation.
4. **Cross-Browser & Responsive Audits:** Verified visual layout integrity and interactive components across Chromium, Firefox, and Safari on desktop, tablet, and mobile viewports.

### 5.2 Test Cases

| ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| **TC01** | User registration with missing required fields | API returns HTTP 400 with specific field error message | Rejected with `"Full name is required"` / `"Password required"` | **PASS** |
| **TC02** | Secure password hashing on account creation | Password stored in MongoDB as a bcrypt hash | Hash with salt rounds verified in database document | **PASS** |
| **TC03** | Patient onboarding with missing blood group | System halts progression and requires valid blood group | Form displays error; backend rejects with HTTP 400 | **PASS** |
| **TC04** | Digital PDF report upload and biomarker extraction | PDF text parsed; biomarkers mapped to canonical names | 11 biomarkers extracted with units and reference ranges | **PASS** |
| **TC05** | Scanned image report upload with OCR fallback | Tesseract OCR activates; extracts legible text | Values parsed into editable preview form | **PASS** |
| **TC06** | Algorithmic Health Score computation | Perfect values score 100; abnormal values deduct score proportionally | Correct health score computed and displayed on gauge | **PASS** |
| **TC07** | 10-System Body Vitals evaluation | Biomarkers accurately categorized into organ systems | Out-of-range markers flag system as "Concern" | **PASS** |
| **TC08** | Unauthorized doctor access to unlinked patient report | Backend blocks request with HTTP 403 Forbidden | Access denied; patient privacy fully protected | **PASS** |
| **TC09** | Doctor-patient link lifecycle (Request -> Accept -> Access) | Doctor can view reports only after accepting request | Reports visible only after status switches to `active` | **PASS** |
| **TC10** | Immediate authorization termination upon link revocation | Doctor loses access immediately when link is deleted | Subsequent query returns HTTP 403 Forbidden | **PASS** |
| **TC11** | Longitudinal trend chart rendering | Recharts plots chronological marker progression with range bands | Interactive line graph displays correct trajectories | **PASS** |
| **TC12** | Side-by-side report comparison matrix (`/compare`) | Calculates absolute and percentage biomarker variances | Comparison table renders delta metrics and trend arrows | **PASS** |
| **TC13** | Personalised Health Advisory generation (`/advisory`) | Returns tailored Do's/Don'ts, BMI, and retest plan | Dedicated advisory page renders complete guidance | **PASS** |
| **TC14** | Responsive navbar icon sizing across viewports | Icons maintain uniform, legible dimensions without shrinking | Navigation icons render at consistent 18–22px sizes | **PASS** |

### 5.3 API and Database Verification
- **Automated Test Suite Output:** Execution of `npm test --prefix server` successfully ran all 14 unit test suites with **14 passed, 0 failed**.
- **Database Inspection (`server/scripts/showDatabase.js`):** Script execution verified the structural integrity of collections in MongoDB:
  - `users`: Verified role partitioning (`patient` and `doctor`) and unique `doctorCode` indexes.
  - `patientprofiles`: Verified mandatory `bloodGroup` persistence and numeric anthropometric fields.
  - `reports`: Verified embedded `parameters` subdocuments containing names, measured values, units, status flags, and severity rankings.
  - `links`: Verified compound unique indexing preventing duplicate doctor-patient link requests.
  - `parameterreferences`: Verified canonical seed library spanning Hematology, Lipids, Renal, Liver, Thyroid, and Glucose panels.

### 5.4 Final Results
All functional and architectural requirements specified for the project were successfully achieved and verified:
- Multimodal report ingestion cleanly processes digital PDFs and scanned images.
- Algorithmic clinical scoring accurately categorizes biomarker deviations and organ system integrity.
- Bidirectional doctor-patient collaboration operates with zero privilege leakage.
- Frontend builds cleanly in production mode with zero compilation errors (`npm run build`).

---

## 6. GitHub and Deployment

### 6.1 GitHub Repository
The project source code is organized into a clean, modular mono-repository:

```
LabLens/
├── client/                     # React 18 + Vite Frontend Application
│   ├── public/                 # Static assets and downloadable sample lab PDFs
│   ├── src/
│   │   ├── api/                # Axios instance and request interceptors
│   │   ├── components/         # Reusable UI cards, tables, Navbar, ProtectedRoute
│   │   │   └── landing/        # Landing page sections (Hero, Features, HowItWorks)
│   │   ├── context/            # AuthContext and session state providers
│   │   ├── pages/              # Route pages (Dashboard, AddReport, Trends, Compare,
│   │   │                       # Advisory, BiomarkerGuide, DoctorDashboard, etc.)
│   │   ├── index.css           # Global clinical design tokens, responsive breakpoints
│   │   └── App.jsx             # Route definitions and role-based wrappers
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express.js REST API Backend
│   ├── config/                 # MongoDB Mongoose connection and memory server setup
│   ├── controllers/            # Request controllers (auth, report, profile, link, etc.)
│   ├── middleware/             # JWT auth, role validation, Multer upload, error handler
│   ├── models/                 # Mongoose schemas (User, Report, PatientProfile, etc.)
│   ├── routes/                 # Express REST endpoint route definitions
│   ├── utils/                  # Clinical analysis engine, parameterStatus, pdfParser
│   ├── tests/                  # Unit and integration test suites
│   ├── scripts/                # Database seeding and inspection utilities
│   └── package.json
├── sample_blood_report.pdf     # Realistic clinical test PDF 1 (Routine Health)
├── sample_metabolic_diabetes_report.pdf # Realistic clinical test PDF 2 (Diabetic Risk)
├── sample_cbc_thyroid_report.pdf        # Realistic clinical test PDF 3 (CBC & Thyroid)
└── README.md                   # Comprehensive architectural and setup documentation
```

*Figure 8: LabLens Repository Directory Structure*

### 6.2 Deployment Details

| Item | Details |
|---|---|
| **GitHub Repository** | https://github.com/kanishkasahal24/LabLens |
| **Frontend Deployment** | Local development: `http://localhost:5173/` (Vercel production-ready via `npm run build`) |
| **Backend API** | Local development: `http://localhost:5000/api` (Render / Railway production-ready) |
| **Database** | MongoDB Atlas Cloud Cluster / Local persistent MongoDB (`mongodb://localhost:27017/lablens`) with automated in-memory fallback for local demonstration |
| **Deployment Platforms** | Vercel (Frontend Client) + Render (Node.js/Express Backend) + MongoDB Atlas (Cloud Database) |

---

## 7. Challenges and Individual Contributions

### 7.1 Challenges and Solutions

| Challenge | Solution | Outcome |
|---|---|---|
| **PDF Extraction Variance (`pdf-parse` v2 API Breakage)** | Version 2.4.5 of `pdf-parse` transitioned from a function-based API to a class constructor (`new PDFParse({ data: buf })`), causing unhandled runtime exceptions. Updated `pdfParser.js` with defensive polymorphism to automatically support both constructor and functional invocation patterns. | Seamless extraction of digital laboratory PDF text without crashes. |
| **Handling Scanned Image Reports and Lab Printout Photos** | Digital stream parsers fail on scanned PDFs or smartphone photos of lab sheets. Integrated `tesseract.js` OCR into the backend ingestion pipeline as an automatic fallback when raw extracted text length is zero. | Multimodal support allowing patients to upload physical printout photos (PNG/JPG) with automatic biomarker recognition. |
| **Preventing Icon Shrinking in Desktop & Mobile Navbar** | Flexbox container recalculations caused SVG navigation icons to shrink or disappear on narrow desktop viewports. Implemented explicit width/height constraints, flex-shrink suppression (`flex-shrink: 0`), and responsive styling in `index.css`. | Navigation icons maintain a consistent, crisp 18–22px dimension across all resolutions. |
| **Preventing Unauthorized Doctor Cross-Access** | Doctors attempting to directly query reports belonging to unlinked patients via URL manipulation. Engineered the `canAccessReport` access-control utility which verifies an active `Link` document before returning clinical report records. | Complete data privacy enforcement guaranteeing patients retain strict ownership of their records. |
| **Maintaining Landing Page Availability for Authenticated Users** | The public landing page was initially unreachable for logged-in users due to automated dashboard redirects. Refactored routing and the landing navigation banner to display a personalized greeting (`Hello, [Name]`) and portal shortcuts, preserving landing page visibility. | Improved user experience allowing logged-in patients to view landing features without logging out. |

### 7.2 Individual Contributions

| Student | Frontend | Backend / API | Database | Testing / Deployment |
|---|---|---|---|---|
| **Purva Renge** | Responsive Navbar design, Landing Page implementation, Add Report upload dropzone, Health Advisory page (`/advisory`), and profile onboarding UI. | Multimodal PDF & Tesseract OCR parsing pipeline, report analysis engine, and health advisory calculation routes. | Mongoose schemas for `patientprofiles` and `reports`; compulsory blood group validation and parameter reference mapping. | Backend automated test suite development (`unit.test.js`), UI responsive testing, and Git workflow management. |
| **Kanishka Sahal** | Report Detail analysis view (10-system vitals grid, health score gauge), Biomarker Guide (`/guide`), and Side-by-Side Report Comparison Matrix (`/compare`). | JWT authentication, role authorization middleware (`requireRole`), doctor-patient linking endpoints, and triage query APIs. | Mongoose schemas for `users`, `doctorprofiles`, `links`, and compound unique index configuration. | API testing with Postman/Thunder Client, database inspection scripting (`showDatabase.js`), and deployment configuration. |

---

## 8. Conclusion and Future Scope

### 8.1 Conclusion
LabLens was developed as an end-to-end full-stack MERN application that effectively solves the problem of inaccessible, fragmented blood test reports. By uniting responsive React 18 interfaces with an Express.js backend and MongoDB document store, the application enables patients to transform raw digital PDFs and scanned lab images into comprehensive, easily understandable health insights.

The platform successfully implements multimodal PDF parsing and OCR text recognition, age- and sex-stratified biomarker range evaluation, an algorithmic 10-system body vitals overview, a composite Health Score (0–100), longitudinal Recharts trend tracking, and multi-report comparison matrices. Concurrently, a secure, bidirectional physician-linking protocol empowers healthcare providers to access historical diagnostic trends before clinical consultations while preserving patient privacy. Rigorous automated unit testing and end-to-end verification confirm that LabLens fulfills all requirements of a modern, full-stack healthcare web application.

### 8.2 Future Scope
While LabLens delivers a comprehensive diagnostic analysis suite, the following enhancements are envisioned for future iterations:
1. **Direct EHR / Health Information Exchange Integration:** Support for HL7 and FHIR (Fast Healthcare Interoperability Resources) protocols to enable direct synchronization with hospital databases and diagnostic laboratory APIs.
2. **AI-Powered Clinical Language Model Summarization:** Integration of privacy-compliant Large Language Models (such as Google Gemini Medical API) to provide conversational, contextual explanations of complex multi-panel findings.
3. **Automated Medication Interaction Cross-Checking:** Cross-referencing extracted abnormal biomarkers with patient-reported prescription medications to alert users to potential drug-induced parameter variations.
4. **Push & SMS Diagnostic Reminders:** Automated notification pipelines alerting patients when routine follow-up screenings (such as 3-month HbA1c tests) are due.
5. **Wearable Device Integration:** Connecting real-time continuous physiological streams (heart rate, sleep cycles, continuous glucose monitoring) with periodic laboratory blood analyses.

---

## References
[1] MongoDB, "MongoDB Documentation and Manual," https://www.mongodb.com/docs/manual/.
[2] Express.js, "Fast, unopinionated, minimalist web framework for Node.js," https://expressjs.com/.
[3] React, "React 18 Documentation – The Library for Web and Native User Interfaces," https://react.dev/.
[4] Node.js, "Node.js v20+ LTS Runtime Documentation," https://nodejs.org/docs/.
[5] Mongoose ODM, "Mongoose v8 Schema and Model Guide," https://mongoosejs.com/docs/.
[6] Tesseract.js, "Pure Javascript Multilingual OCR Engine," https://tesseract.projectnaptha.com/.
[7] Recharts, "Composable React Charting Library Built on SVG," https://recharts.org/.
[8] OWASP Foundation, "OWASP Top 10 Web Application Security Risks," https://owasp.org/www-project-top-ten/.
