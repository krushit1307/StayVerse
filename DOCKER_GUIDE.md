# Docker Guide: WanderLust Containerization

Welcome to the Docker Guide! This document is designed to teach you the concepts of Docker and show you how to build, run, and manage your containerized WanderLust application.

---

## 📖 Introduction to Docker Concepts

If you are new to Docker, here are the core concepts you need to know:

1. **Docker Image**: A read-only blueprint (or template) that contains the code, runtime, libraries, environment variables, and configuration files needed to run an application. Think of it as a snapshot of your application environment.
2. **Docker Container**: A running, isolated instance of a Docker Image. Containers are lightweight, isolated from each other, and run directly on the host OS kernel.
3. **Dockerfile**: A script containing a list of instructions on how to build a Docker Image.
4. **Volumes**: A way to persist data generated and used by Docker containers. Since containers are ephemeral (their data is lost when they are deleted), we mount a volume on the host system so that databases (like MongoDB) keep their data.
5. **Docker Compose**: A tool for defining and running multi-container Docker applications. With a single YAML file (`docker-compose.yml`), you configure all your application's services (database, backend, frontend) and start them with one command.

---

## 🏗️ WanderLust Architecture in Docker

We have containerized WanderLust into three interacting services:

```mermaid
graph TD
    subgraph Host Machine
        Browser[User Web Browser - Port 3000]
    end
    subgraph Docker Network
        Frontend[Frontend Container - Port 3000]
        Backend[Backend Container - Port 8080]
        DB[Database Container - MongoDB - Port 27017]
    end
    
    Browser -->|Accesses UI| Frontend
    Browser -->|Sends API Requests| Backend
    Backend -->|Reads/Writes Data| DB
```

1. **`db` (MongoDB)**: Runs the official `mongo:6.0` image. Its data is persisted in a Docker volume called `mongo-data`, so your listings and bookings won't be deleted when the database container stops.
2. **`backend` (Node.js/Express)**: Builds using the root [Dockerfile](file:///e:/Krushit_ALL/WebDevelopment/Major%20Project/WanderLust/wanderlust-main/Dockerfile) and runs the API server on port `8080`. It connects to the database container using the database host name `db` (configured via `MONGO_URL` env variable).
3. **`frontend` (React/Vite)**: Builds using the [Frontend Dockerfile](file:///e:/Krushit_ALL/WebDevelopment/Major%20Project/WanderLust/wanderlust-main/Frontend/Wander-lust-main/Dockerfile) and runs the Vite dev server on port `3000`.

---

## 🚀 How to Run the App using Docker Compose

Follow these steps to run the application:

### 1. Prerequisites
Make sure you have **Docker Desktop** installed and running on your machine:
- Download it from [docker.com](https://www.docker.com/products/docker-desktop/) if you haven't already.
- Make sure local MongoDB is stopped (if you have MongoDB running locally as a Windows Service, stop it using Task Manager -> Services -> `MongoDB` -> Stop, to avoid port conflict on `27017`).

### 2. Start all services
In your terminal, navigate to the root directory of the project and run:
```bash
docker compose up --build -d
```
*What this does:*
- `--build`: Rebuilds the images for the backend and frontend to include your latest code.
- `-d` (detached mode): Runs containers in the background, freeing up your terminal.

### 3. Initialize/Seed the Database
The first time you run the app, the database will be empty. You can run the database seeding script **inside the running backend container**:
```bash
docker compose exec backend npm run seed
```
*What this does:*
- `docker compose exec backend`: Runs a command inside the running `backend` container.
- `npm run seed`: Executes the database initialization script `init/index.js` which drops the listings collection and inserts sample listings and test users.

### 4. Open the App in Your Browser
- Open the frontend web app at: **`http://localhost:3000`**
- You can access the backend API directly at: **`http://localhost:8080/api/listings`**

---

## 🛠️ Management Command Reference

Here are the most common commands you will use:

### View Status of Containers
To see which containers are running and their port mappings:
```bash
docker compose ps
```

### View Logs
To view real-time logs for all containers:
```bash
docker compose logs -f
```
To view logs for only the backend service:
```bash
docker compose logs -f backend
```

### Stop the Containers
To stop the services while preserving your MongoDB database data:
```bash
docker compose stop
```

To stop and completely remove the containers, networks, and configurations:
```bash
docker compose down
```

To stop, remove containers, and **completely erase the database volume** (starts with a fresh database next time):
```bash
docker compose down -v
```

---

## 🔍 Troubleshooting & FAQs

### Port `27017` or `8080` / `3000` is already in use
This means you have another application or database running locally on your computer using those ports.
- **Fix for MongoDB**: Open Windows Services (search "Services" in Start menu), look for "MongoDB Server", right-click and choose **Stop**.
- **Fix for React or Node**: Stop any running terminals where you previously ran `npm run dev` or `node app.js`.

### Changes to `package.json` are not reflected inside containers
If you add a new npm package, Docker does not automatically download it because it uses cached layers from the initial build.
- **Fix**: Rebuild your containers using `docker compose up --build -d`.

### Checking database contents directly
Since we mapped the database container's port `27017:27017` to your host machine, you can connect your local **MongoDB Compass** using the connection string:
```
mongodb://localhost:27017/wanderlust
```
This lets you visualize listings, reviews, bookings, and users directly in Compass!
