# Project Tasks (Spring Boot + React)

This repository contains:
- **Backend**: Spring Boot application located in `project-tasks/`
- **Frontend**: React application located in `frontend/`

## Prerequisites

- **Java**: 17+ (recommended)
- **Maven**: 3.8+ (or use the Maven wrapper if included)
- **Node.js**: 18+ (recommended)
- **npm**: 9+ (or yarn/pnpm if your project uses it)

Verify installations:
  ``bash
java -version
mvn -v
node -v
npm -v

## To run Backend
-Open XAMPP:
  .Run Apache
  .Run MySQL (change the port to 3306 in application.yml)
  
cd project-tasks
mvn spring-boot:run

##Run backend unit tests
cd project-tasks
mvn test

## Build backend (optional)
cd project-tasks
mvn clean package

Frontend (React)
##Install dependencies
cd frontend
npm install

##Run the frontend (dev server)
cd frontend
npm run dev
