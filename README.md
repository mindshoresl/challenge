cat << 'EOF' > README.md
# 🌐 Space Explorer

A modern, full-stack cosmic data platform built with cutting-edge technologies. Space Explorer enables users to connect directly with official NASA telemetry registries, organize media items into highly custom structural collections, and utilize artificial intelligence to extract deep stellar analytics.

---

## 🎯 Project Overview

Space Explorer is a full-featured space curation network built as an advanced implementation for the MindShore Technical Challenge. It demonstrates professional engineering practices including asynchronous container orchestration, modular clean architectural boundaries, custom JWT authorization context pipelines, and granular rate-limiting algorithms to safeguard downstream integration limits.

**Status:** Challenge-Completed | **Architecture:** Monorepo (React 19 Frontend + .NET 10 Backend)

---

## ✨ Features

### Authentication & Security
- 🔐 **Secure Registration & Login** - Identity authorization driven by JSON Web Tokens (JWT) protecting user-specific computational requests.
- 🔒 **Password Cryptography** - Heavyweight server-side BCrypt credential hashing safeguarding structural user records.
- 🚪 **Session Demarcation** - Instant client-side state flush and clean routing protection.

### Cosmic Exploration Features
- 🔍 **NASA Advanced Search** - Multi-criteria parameter scanning across the official NASA Image and Video Library with tailored runtime sanitization.
- 📂 **Galactic Album Curation** - Custom folder management enabling researchers to bundle specific deep-space phenomena into custom collections.
- 🏷️ **Dynamic Tag Matrix** - Direct association layouts mapping space items with custom structural keyword metadata.

### AI Integration & Extras (Chosen Multi-Differentiators)
- 🧠 **AI-Powered Image Comparison Lab** - **(Differentiator 1)** Select two or more saved images from cosmic albums and dispatch side-by-side telemetric assessments with automated synthesis summaries derived via Large Language Models.
- 🧬 **Autonomous Relational Ingestion** - Enriched automated context extraction, appending dynamic scientific overviews and structural historical metadata records to matching assets.

### User Experience
- 📱 **Fluid Responsive Design** - Viewports engineered with live dynamic state height/width listeners preventing media text overflows on mobile nodes.
- ⚡ **Asynchronous Loading States** - Cohesive UI skeleton layouts, modal interaction alerts, and robust empty state tracking for missing astronomical records.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (Latest Release) with Vite as an ultra-fast build toolchain.
- **Language:** TypeScript (Strict structural typing).
- **State Management:** Local Component Hook matrices backed by React Global Context Routers.
- **Client Networking:** Axios instances targeting custom dockerized infrastructure routes.
- **Vector Toolkit:** Lucide React icons.
- **Routing Engine:** React Router DOM v6.

### Backend
- **Runtime Environment:** .NET 10 Web API.
- **Architectural Pattern:** Clean Architecture (Separation of API, Core Domain Entities, and Infrastructure services).
- **Security Middlewares:** Native Microsoft Fixed Window Rate Limiter configuration to mitigate API quota exhaustion.
- **Environment Handling:** DotNetEnv compilation handlers.

### Database & Environments
- **System:** PostgreSQL 16 (Engine wrapped in Alpine Linux).
- **Data Ingestion:** Automated Entity Framework migration runner combined with a data seeder module execution upon system startup.
- **Containerization:** Comprehensive multi-stage Docker configurations.

---

## 📁 Project Structure
challenge/
├── frontend/                 # React 19 TypeScript client application
│   ├── src/
│   │   ├── components/       # Reusable layout fragments and modals
│   │   │   ├── Layout.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── SaveToCollectionModal.tsx
│   │   │   └── SweetModal.tsx
│   │   ├── core/             # API routing configurations and base stores
│   │   │   ├── api.ts
│   │   │   └── store.ts
│   │   ├── features/         # Domain-driven functional modules
│   │   │   ├── ai-tools/     # Comparison Page viewport view
│   │   │   │   └── ComparisonPage.tsx
│   │   │   ├── auth/         # Authentication layout forms and slices
│   │   │   │   ├── AuthPages.tsx
│   │   │   │   └── authSlice.ts
│   │   │   ├── collections/  # Album galleries and collection structures
│   │   │   │   └── CollectionsPage.tsx
│   │   │   └── dashboard/    # Main NASA catalog query workspace
│   │   │       └── SearchPage.tsx
│   │   ├── test/             # Frontend unit test suites
│   │   │   └── Layout.test.tsx
│   │   ├── types/            # Strict TypeScript interface declarations
│   │   ├── App.tsx           # Route directory definitions
│   │   └── main.tsx          # Application bootloader mount
│   ├── package.json
│   └── vite.config.ts        # Vite configuration tracking vitest contexts
│
└── backend/                  # .NET 10 Clean Architecture API application
├── SpaceExplorer.API/           # Controllers and HTTP configuration pipeline
│   ├── Controllers/
│   │   ├── AiController.cs
│   │   ├── AuthController.cs
│   │   ├── CollectionController.cs
│   │   └── NasaController.cs
│   └── Program.cs               # API pipeline bootstrapper (CORS, Rate Limits)
├── SpaceExplorer.Core/          # Domain Entities, DTO contracts, and Interfaces
│   ├── DTOs/
│   ├── Entities/
│   │   ├── Collection.cs
│   │   ├── CollectionMedia.cs
│   │   ├── MediaItem.cs
│   │   ├── MediaItemTag.cs
│   │   ├── Tag.cs
│   │   └── User.cs
│   └── Interfaces/
├── SpaceExplorer.Infrastructure/# Data Context mapping and external API clients
│   ├── Data/
│   │   ├── AppDbContext.cs
│   │   └── DbInitializer.cs     # Automatic production database seeding engine
│   └── Services/
└── SpaceExplorer.Tests/         # Backend xUnit testing target suites

---

## 🗄️ Database Schema

The PostgreSQL cluster maintains a relational model containing 6 core tables with strict reference validation:

### Users Table
- Id (UUID, PRIMARY KEY)
- Email (VARCHAR(255), UNIQUE, INDEX)
- PasswordHash (TEXT)
- CreatedAt (TIMESTAMP WITH TIME ZONE)

### Collections Table
- Id (UUID, PRIMARY KEY)
- Name (VARCHAR(100))
- Description (VARCHAR(500))
- UserId (UUID, FOREIGN KEY → Users.Id)
- CreatedAt (TIMESTAMP WITH TIME ZONE)

### MediaItems Table
- Id (TEXT, PRIMARY KEY) -- Catalog token string delivered from NASA API repositories
- Title (VARCHAR(200))
- Description (TEXT)
- Url (TEXT)
- MediaType (VARCHAR(50))
- AiEnrichedDescription (TEXT)
- AiFunFact (TEXT)

### CollectionMedias Table
- CollectionId (UUID, PRIMARY KEY, FOREIGN KEY → Collections.Id)
- MediaItemId (TEXT, PRIMARY KEY, FOREIGN KEY → MediaItems.Id)
- AddedAt (TIMESTAMP WITH TIME ZONE)

### Tags Table
- Id (UUID, PRIMARY KEY)
- Name (VARCHAR(50), UNIQUE, INDEX)

### MediaItemTags Table
- MediaItemId (TEXT, PRIMARY KEY, FOREIGN KEY → MediaItems.Id)
- TagId (UUID, PRIMARY KEY, FOREIGN KEY → Tags.Id)

---

## 🚀 Installation & Setup

### Prerequisites
* Docker Desktop installed and initialized on your environment.
* Git toolchain.

### Container Execution Steps

1. Clone the Project Repository:
   git clone https://github.com/Juansegomezn/challenge.git
   cd challenge

2. Establish Environment Credentials:
   Configure a root .env file at the directory base to host external API secrets:
   NASA_API_KEY=your_nasa_api_key_string
   OPENAI_API_KEY=your_llm_api_key_string

3. Orchestrate Container Ecosystem:
   Deploy the entire application structure simultaneously using Docker Compose:
   docker compose up -d --build

The container runtime will build matching binaries and expose public address maps:
* 🌐 Client Interface: http://localhost:80
* ⚡ Web API Service: http://localhost:5100
* 🗄️ Database Instance: localhost:5432

### Database Seeding Mechanism
You do not need to execute separate database migration tools or trigger standalone script paths. Upon container initialization, DbInitializer.cs checks table structural states, automatically pushes pending model migrations, and seeds standard default telemetry records to enable testing straight out of the box.

---

## 📖 API Endpoints Overview

### Authentication
* POST /api/auth/register - Instantiate a new researcher account
* POST /api/auth/login - Validate credentials and distribute signed secure JWT tokens

### Cosmic Data Gateway
* GET /api/nasa/search - Internal proxy querying sanitized NASA parameters

### Collection & Tag Management
* GET /api/collection - Fetch specialized albums owned by the authenticated explorer
* POST /api/collection - Create a custom themed storage folder
* POST /api/collection/media/:mediaId/tags - Append relational tags to specific images

---

## 🔐 Security Features

* ✅ Cryptographic Password Sealing – Work-factored BCrypt password encryption blocks.
* ✅ JWT Pipeline Tokens – Secure cryptographically-signed authorization state tracking.
* ✅ API Rate Limiting Enforcement – Configured with a FixedWindowLimiter responding with standard 429 Too Many Requests when transaction thresholds are violated.
* ✅ CORS Pipeline Sandboxing – Explicitly restricted cross-origin policies binding production network interfaces securely.

---

## 🔄 Development Workflow

### Frontend Execution
* Vite compilation supporting rapid Hot Module Replacement (HMR).
* Modular CSS theme context and state reactive size adaptations.
* Unit testing processes managed through custom Vitest configuration roots.

### Backend Execution
* Domain modeling backed by decoupled Service classes.
* Automatic Entity Framework schema mapping pipelines.
* Unit testing verification targets powered via standard xUnit.

---

## 💻 Environment Variables

### Root Operational .env Blueprint
NASA_API_KEY=your_secret_nasa_api_key_here
OPENAI_API_KEY=your_secret_openai_api_key_here

### Frontend Configuration
Frontend connectivity bridges seamlessly via Axios instances targeting http://localhost:5100 as the isolated API network container route.

---

## 🎨 Design Decisions & Trade-offs

### Architectural Selections: State-Driven Responsive Width Monitors vs Standard Media Queries
* The Choice: The layout viewports use runtime state-monitored window tracking parameters (window.innerWidth) in place of conventional CSS media query sheets.
* The Trade-off: While CSS sheets parse natively through lower rendering layers, maintaining mobile boundaries inside state arrays allowed the engine to dynamically switch Lucide icon properties, modify conditional flex orientations, and adjust grid layout counts immediately based on changing viewports without polluting global style registries.

### Environment Contexts: Retaining Development Mode Scopes Inside Containers
* The Choice: The backend docker cluster explicitly forces a development scoping variable configuration.
* The Trade-off: Exposing development configurations retains OpenApi endpoints alive inside the production runtime container. While a traditional production environment disables documentation routes to minimize attack surfaces, maintaining this access profile allows engineering evaluators to directly audit active endpoints via JSON schema files without compiling source branches locally.

---

## 📦 Key Dependencies

### Frontend (package.json)
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^6.22.3",
    "axios": "^1.6.8",
    "lucide-react": "^0.363.0"
  }
}

### Backend (SpaceExplorer.API.csproj)
<ItemGroup>
  <PackageReference Include="BCrypt.Net-Next" Version="4.0.3" />
  <PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="10.0.0" />
  <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="10.0.0" />
  <PackageReference Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="10.0.0" />
</ItemGroup>

---

## 📚 Component Architecture

Data pipelines route seamlessly from user actions down to data access points:

1. Viewports prompt actions triggering internal handlers.
2. Form fields or item arrays validate inputs matching strict TypeScript Type schemas.
3. Network queries bridge to the target container API via Axios endpoints.
4. The backend evaluates transaction thresholds through Rate Limiting middlewares before querying the PostgreSQL layer.

---

## 🔮 What I Would Do With More Time

Given extended development cycles to transform this proof-of-concept into a resilient production software platform, engineering resources would target the following optimizations:

### 1. Unified Component Componentization (<MediaCard /> Redesign)
The client current presents repeating card implementations across different operational files like SearchPage.tsx, CollectionsPage.tsx, and ComparisonPage.tsx. Restructuring these views to share a single, configurable atom component like <MediaCard /> would eliminate template layout duplication, solidify visual parity, and condense future style refinement efforts to a singular maintenance target.

### 2. Implementation of a Centralized TypeScript Type Dictionary
Rather than managing local interface block configurations within individual directory layouts, introducing an isolated /src/types/cosmic.types.ts type module layer would allow the client app to declare immutable, enterprise-grade data model contracts for User, Collection, and MediaItem.

### 3. Production Deployment & Continuous Integration Pipeline
While the local orchestrator relies successfully on multi-stage docker setups, moving toward actual live operations would warrant setting up a robust CI/CD workflow via GitHub Actions to automate image publication to Amazon ECR or Docker Hub. Transitioning from plain Docker Compose to AWS ECS (Elastic Container Service) or Kubernetes (EKS) would provide granular multi-zone cluster scaling, automated load balancing via AWS ALB, secure environment key wrapping through AWS Secrets Manager, and persistent isolated connection networks safeguarding the PostgreSQL engine from unauthorized internet paths.

---

## 📄 License

This repository is distributed as open-source software under the terms of the MIT License.

Made by [Juan Gomez](https://github.com/Juansegomezn)