# Skillens

> **Interview Intelligence, Competency Analysis & Career Strategy Engine.**

Skillens converts job specifications and candidate resumes into a structured preparation workspace. Powered by Google Gemini, it evaluates role fit, prioritizes skill gaps, generates tailored technical and behavioral questions with model answers, and builds an interactive day-by-day preparation roadmap alongside a role-aligned PDF resume export.

---

## Key Features

* **Semantic Match Scoring**: Compares your resume against target job descriptions with an overall readiness score and prioritized skill-gap breakdown (high, moderate, foundational).
* **Technical & Behavioral Question Banks**:
  * **Technical Questions**: System design, architecture, and stack-specific questions tailored to the role.
  * **Behavioral Questions**: Role-relevant STAR-methodology scenarios.
  * **Evaluation Objectives & Model Answers**: Displays the interviewer's objective alongside a structured answer with one-click copy and full-text search filtering.
* **Interactive Daily Roadmap**:
  * Progressive multi-day preparation schedule with daily focus themes.
  * Checkable task items with persistent progress tracking in `localStorage`.
* **Tailored PDF Resume Export**:
  * Generates and compiles a role-aligned HTML resume into a downloadable PDF via headless Puppeteer.
* **Production Obsidian & Cobalt UI**:
  * High-craft dark workspace built with neutral obsidian/zinc surfaces, cobalt accents, tabular metrics, and custom geometric SVG icons.
* **Session Authentication**:
  * JWT authentication stored in HTTP-only cookies (with cross-site `SameSite=None; Secure` support in production), Bcrypt password hashing, and server-side token blacklisting on logout.

---

## System Architecture

Skillens follows a structured **4-Layer Architecture** on the frontend paired with an Express REST backend and Google Gemini services:

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 + Vite)"]
        UI["UI Layer\n(Pages & Components)"] --> Hook["Hook Layer\n(useAuth, useInterview)"]
        Hook --> State["State Layer\n(AuthContext, InterviewContext)"]
        State --> Service["API Service Layer\n(Axios Instances)"]
    end

    subgraph Server ["Backend (Node.js + Express 5)"]
        Router["Express Routers\n(/api/auth, /api/interview)"]
        Controller["Controllers & Multer Middleware"]
        AIService["AI Engine (Google GenAI SDK)"]
        Puppeteer["Puppeteer PDF Compiler"]
    end

    subgraph Data ["External & Storage"]
        Mongo[("MongoDB")]
        Gemini["Google Gemini API\n(gemini-3.1-flash-lite)"]
    end

    Service -->|HTTP Requests + Cookies| Router
    Router --> Controller
    Controller --> Mongo
    Controller --> AIService
    AIService --> Gemini
    Controller --> Puppeteer
```

---

## Tech Stack

### Frontend
| Technology | Description |
|---|---|
| **React 19** | UI framework with JSX transform and React Hooks |
| **Vite** | Frontend build tooling and HMR dev server |
| **React Router v8** | Client-side routing with protected route guards |
| **Sass (Dart Sass)** | Modular design tokens, animations, and responsive stylesheets |
| **Custom SVG Primitives** | Lightweight, dependency-free geometric UI icons (`Icons.jsx`) |
| **Axios** | HTTP client configured with `withCredentials: true` for cookie auth |

### Backend
| Technology | Description |
|---|---|
| **Node.js & Express 5** | Asynchronous REST API server |
| **MongoDB & Mongoose 9** | Database modeling for users, interview reports, and token blacklists |
| **@google/genai** | Google GenAI SDK (`gemini-3.1-flash-lite`) |
| **Puppeteer** | Headless Chrome compiler for generating PDF resumes |
| **PDF-Parse** | Text extraction from uploaded candidate resumes |
| **Multer** | Multipart form-data handling for resume file uploads |
| **JWT & BcryptJS** | Password hashing and token-based session authentication |

---

## Repository Structure

```
Skillens/
├── 4_layer_arch.md               # 4-layer architecture notes
├── README.md                     # Project documentation
├── Backend/                      # Node.js Express REST API
│   ├── .env.example              # Backend environment template
│   ├── server.js                 # Server entry point & DB connection
│   ├── package.json
│   └── src/
│       ├── app.js                # Express app setup, proxy trust & CORS
│       ├── config/               # Database connection configuration
│       ├── controllers/          # Request handlers (auth, interview)
│       ├── middlewares/          # JWT auth & Multer file upload
│       ├── models/               # Mongoose schemas (User, InterviewReport, Blacklist)
│       ├── routes/               # API route definitions
│       └── services/             # Gemini AI integration & PDF generator
└── Frontend/                     # React 19 Single Page Application
    ├── .env.example              # Frontend environment template
    ├── vercel.json               # SPA client-side routing rewrite (for Vercel)
    ├── index.html                # HTML template with Inter & JetBrains Mono fonts
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx               # Context providers & router wrapper
        ├── app.routes.jsx        # Route configuration
        ├── components/common/    # Reusable UI (Navbar, Loader, Icons)
        ├── features/
        │   ├── auth/             # Auth pages, AuthLayout, Protected, hooks, services
        │   └── interview/        # Workspace, report view, hooks, services
        └── styles/               # Design tokens, variables, global styles
```

---

## Getting Started

### Prerequisites
* **Node.js**: v18.x or higher
* **npm**: v9.x or higher
* **MongoDB**: Local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URI
* **Google Gemini API Key**: From [Google AI Studio](https://aistudio.google.com/)

---

### 1. Backend Setup

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```
   > **Note (Puppeteer Chrome)**: Puppeteer uses headless Chrome to generate PDFs. If Chrome was not downloaded during installation, install it with:
   > ```bash
   > npx puppeteer browsers install chrome
   > ```

3. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Update the values in `Backend/.env`:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
   JWT_SECRET=your_jwt_secret_here
   GOOGLE_GENAI_API_KEY=your_google_genai_api_key_here
   FRONTEND_URL=http://localhost:5173
   ```

4. Start the backend server:
   ```bash
   # Development with nodemon
   npm run dev

   # Production
   npm start
   ```
   *The server runs on `http://localhost:3000`.*

---

### 2. Frontend Setup

1. Navigate to the `Frontend` directory:
   ```bash
   cd ../Frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_API_URL=http://localhost:3000
   ```

4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   *The application runs on `http://localhost:5173`.*

5. Build for production:
   ```bash
   npm run build
   ```

---

## Deployment (Render & Vercel)

### Backend on Render (Web Service)
1. Create a new **Web Service** connected to this repository with **Root Directory** set to `Backend`.
2. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
3. Configure environment variables:
   - `NODE_ENV=production`
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GOOGLE_GENAI_API_KEY`
   - `FRONTEND_URL` (your deployed frontend URL, or comma-separated URLs if hosting on both Render and Vercel, without trailing slashes)
4. *Note on PDF Generation*: On Render's native Node runtime, Puppeteer may fail to launch Chrome due to missing Linux shared libraries. Use a Docker runtime if you need reliable server-side PDF exports in production.

### Frontend on Render (Static Site)
1. Create a new **Static Site** connected to this repository with **Root Directory** set to `Frontend`.
2. Set **Build Command** to `npm install && npm run build` and **Publish Directory** to `dist`.
3. Add the environment variable:
   - `VITE_API_URL` (your Render backend URL, without a trailing slash)
4. Under **Redirects/Rewrites** in the Render dashboard, add a rewrite rule so React Router routes work on refresh:
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`

### Frontend on Vercel (Optional / Alternative)
1. Import this repository in **Vercel** with **Root Directory** set to `Frontend` and **Framework Preset** set to `Vite`.
2. Set the environment variable:
   - `VITE_API_URL` (your Render backend URL, without a trailing slash)
3. [Frontend/vercel.json](Frontend/vercel.json) handles client-side route rewrites automatically.

---

## API Reference

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user (`username`, `email`, `password`) | No |
| `POST` | `/api/auth/login` | Log into an existing account (`email`, `password`) | No |
| `GET` | `/api/auth/logout` | Blacklist token and clear session cookie | Yes |
| `GET` | `/api/auth/get-me` | Retrieve authenticated user profile | Yes |

### Interview Endpoints (`/api/interview`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/interview/generate-interview-report` | Upload resume (`multipart/form-data`) & JD to generate a plan | Yes |
| `GET` | `/api/interview` | Retrieve all saved interview plans for the logged-in user | Yes |
| `GET` | `/api/interview/:id` | Fetch full report details by Interview Report ID | Yes |
| `POST` | `/api/interview/resume/pdf/:id` | Compile and download an aligned PDF resume | Yes |

---

## Usage Workflow

1. **Sign Up / Sign In**: Create an account or sign in to access your workspace.
2. **Input Job Description**: Paste the target role specification (or click **Load sample**).
3. **Upload Resume**: Drag and drop or browse for your resume (PDF or DOCX) and optionally add extra context.
4. **Generate Plan**: Click **Generate interview plan** to evaluate role fit, skill gaps, questions, and a preparation schedule.
5. **Practice & Export**:
   * Filter and review technical and behavioral questions with evaluation objectives and model answers.
   * Track your daily tasks in the **Prep Roadmap** tab.
   * Click **Export resume PDF** to download a tailored PDF resume.

---

## Troubleshooting

* **Puppeteer: Could not find Chrome (`Error: Could not find Chrome`)**:
  Puppeteer requires a matching headless Chrome/Chromium browser binary to compile resume HTML into PDF. Run:
  ```bash
  cd Backend
  npx puppeteer browsers install chrome
  ```
  On Linux, also ensure standard shared libraries required by headless Chrome (`libnss3`, `libatk-bridge2.0-0`, `libx11-xcb1`, `libdrm2`, `libgbm1`) are installed.

* **Gemini 429 (Rate Limit Exceeded)**:
  If you encounter `RateLimitError: 429 Quota exceeded for metric: generate_content_free_tier_requests`, wait briefly before retrying or review your quota tier in [Google AI Studio](https://ai.dev/rate-limit).

* **Resume Parsing Issues**:
  Ensure your uploaded PDF contains selectable text (not a scanned image) so `pdf-parse` can extract the content accurately.

---

## License

This project is licensed under the [ISC License](LICENSE).
