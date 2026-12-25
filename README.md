TaskFlow – GST-Enabled Hierarchical Task Management System:-

TaskFlow is a web-based task management system designed for companies to manage employees, reporting structures and daily work. It allows administrators to manage employees, while managers and team leads can assign tasks and track progress within their teams.

Features:-
1.Company registration with GSTIN lookup
2.Employee management
3.Role-based access for Admin, Manager, Team Lead and Employee
4.Hierarchical employee reporting
5.Task creation and assignment
6.Task priority and due date management
7.Task status tracking
8.Company-level data isolation
9.JWT-based authentication


Technology Stack:-

Frontend:-
Next.js
React
Tailwind CSS

Backend:-
Node.js
Express.js

Database:-
PostgreSQL (Neon)
Drizzle ORM

Authentication:-
JWT
bcrypt
HTTP-only cookies


Project Structure:-

TaskFlow/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md


Prerequisites:-
Install the following before running the project:

Node.js
npm
Git
PostgreSQL database or Neon PostgreSQL account

Installation and Setup:-
1. Clone the repository
git clone https://github.com/Manavrana-001/TaskFlow-GST-Enabled-Hierarchical-Task-Management-System.git

2. Open the project directory
cd TaskFlow-GST-Enabled-Hierarchical-Task-Management-System

3. Backend Setup
Open a terminal and navigate to the backend folder:
cd backend
npm install

Create a .env file using the provided .env.example file.
Configure the required environment variables, including:

Database connection URL
JWT secret
GST API key
Server port

Run database migrations:
npx drizzle-kit migrate

Start the backend server:
npm run dev

4. Frontend Setup
Open another terminal from the project root:
cd frontend
npm install

Create a .env.local file and configure the backend API URL.
Start the frontend:
npm run dev

5. Open the Application
Visit the following URL in your browser:
http://localhost:3000

Make sure both frontend and backend servers are running.

User Roles

Admin:-
1.Manage company information.
2.Add and manage employees.
3.Create and assign tasks.
4.View company-wide tasks.

Manager:-
1.View employees within the permitted reporting hierarchy.
2.Assign tasks to permitted team members.
3.Track team tasks.

Team Lead:-
1.Manage direct reporting employees.
2.Assign tasks to team members.
3.Monitor task progress.

Employee:-
1.View assigned tasks.
2.Update task status.
3.Track pending and completed work.

Environment Variables
Both frontend and backend require their own environment configuration.
Refer to the .env.example files in their respective directories.
Never commit actual .env files, passwords, API keys or database credentials to GitHub.
Running the Project
Run the frontend and backend in separate terminals. Ensure the database is connected and all required environment variables are configured before starting the application.
