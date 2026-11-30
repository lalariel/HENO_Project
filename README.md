# HENO_Project
A collaborative challenge management platform with AI-powered task planning.

## Technology Stack

- Frontend: React, TypeScript, Vite
- Backend: Python, FastAPI
- Database: Supabase (PostgreSQL)
- Infrastructure: Docker and Docker Compose
- Version Control: GitHub
- Project Management: Azure DevOps

## Prerequisites

- Git
- Docker Desktop
- Visual Studio Code
- Access to the shared HENO Supabase project

## Getting Started

### 1. Clone the Repository

Clone the GitHub repository and open the project
folder in Visual Studio Code.

### 2. Configure Environment Variables

Create a `.env` file in the root directory by
copying `.env.example`.

Set the following environment variables:

    SUPABASE_URL=your_project_url
    SUPABASE_SECRET_KEY=your_secret_key

Never commit the `.env` file or secret keys
to GitHub.

### 3. Run the Project

Make sure Docker Desktop is running.

From the project root directory, run:

    docker compose up --build

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Swagger API: http://localhost:8000/docs
- Health Check: http://localhost:8000/health
- Database Health Check:
  http://localhost:8000/health/database

Click the connection test button on the frontend
to verify the complete system connection.

### 5. Stop the Project

    docker compose down

## Git and Pull Request Policy

- The main branch must contain stable code.
- Each task must be developed in a separate branch.
- Direct pushes to main are prohibited.
- All changes must be submitted through a Pull Request.
- Pull Requests require at least one approval.
- Review comments must be resolved before merging.
- The team leader approves code integration.
- Never commit confidential information.

## Development Status

The project is currently in the infrastructure
development stage.

The frontend, backend and shared database
are connected and running through Docker Compose.

Authentication and application-level authorization
have not been implemented yet.

Use development and test data only.

