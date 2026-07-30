# GL-Taskflow

A modern task and project management application with integrated AI capabilities. Built with Node.js, Express, and PostgreSQL, GL-Taskflow helps teams organize projects, track tasks, and collaborate effectively.

## Features

- **User Authentication**: Secure signup and signin with JWT tokens and bcrypt password hashing
- **Project Management**: Create and manage multiple projects with descriptions
- **Task Tracking**: Comprehensive task management with:
  - Status tracking (todo, inprogress, done)
  - Priority levels
  - Due dates with color coding
  - Tags for categorization
  - Time estimation
  - Team member assignment
- **Team Collaboration**: Manage team members with roles, status tracking, and activity monitoring
- **Kanban-style Organization**: Visual task organization with drag-and-drop capabilities
- **Database Seeding**: Automatic seeding of sample projects, tasks, and team members
- **Docker Support**: Containerized deployment with Docker
- **CORS Configuration**: Configurable cross-origin resource sharing

## Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database (via `pg` library)
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management
- **nodemon** - Development server with auto-reload

### Database Schema
- **users**: User accounts with email, password, name, family name, and phone
- **projects**: Project information with name and description
- **tasks**: Task details with project references, status, priority, tags, and assignments
- **members**: Team member information with roles, status, and activity tracking

## Project Structure

```
TASKFLOW PROJECT/
├── backend/
│   ├── app.js                  # Express app configuration
│   ├── server.js               # Server entry point
│   ├── db.js                   # Database connection and initialization
│   ├── .env                    # Environment variables
│   ├── Dockerfile              # Docker configuration
│   ├── package.json            # Node.js dependencies
│   ├── controllers/            # Route controllers
│   │   ├── authController.js   # Authentication logic
│   │   ├── projectsController.js
│   │   ├── tasksController.js
│   │   └── teamController.js
│   ├── middleware/             # Express middleware
│   │   └── auth.js            # Authentication middleware
│   └── routes/                 # Route definitions (if exists)
└── README.md                   # This file
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory with the following variables:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/taskflow
JWT_SECRET=your_jwt_secret_key
PORT=3000
CORS_ORIGIN=*
NODE_ENV=development
```

4. Start the development server:
```bash
npm run dev
```

Or for production:
```bash
npm start
```

The server will start on port 3000 (or the port specified in your `.env` file).

## API Endpoints

### Authentication
- `POST /signup` - Create a new user account
- `POST /signin` - Sign in with existing credentials

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create a new project
- `PUT /api/projects/:id` - Update a project
- `DELETE /api/projects/:id` - Delete a project

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Team Members
- `GET /api/members` - Get all team members
- `POST /api/members` - Add a new team member
- `PUT /api/members/:id` - Update team member
- `DELETE /api/members/:id` - Remove team member

### Health Check
- `GET /health` - Server health status

## Database Initialization

The application automatically initializes the database schema on startup with the following tables:
- Users (with unique email constraint)
- Projects
- Tasks (with foreign key to projects)
- Members (with foreign key to projects)

It also seeds default data if the tables are empty:
- 3 sample projects
- 4 sample tasks
- 4 sample team members

## Docker Deployment

Build and run with Docker:

```bash
cd backend
docker build -t taskflow-backend .
docker run -p 3000:3000 --env-file .env taskflow-backend
```

## Development

### Running in Development Mode
```bash
npm run dev
```
This uses nodemon for automatic server restart on file changes.

### Database Connection
Ensure your PostgreSQL database is running and the connection string in `.env` is correct.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT token signing | Required |
| `PORT` | Server port | 3000 |
| `CORS_ORIGIN` | CORS allowed origins | * |
| `NODE_ENV` | Environment (development/production) | development |

## Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token authentication with 7-day expiration
- CORS configuration for cross-origin requests
- SQL injection prevention via parameterized queries
- Unique email constraint for user registration

## Author

**Melek Bouabid**

## Contributors

- **Yosra Gadhgadhi** - gadhgadhiyosra2@gmail.com

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request. 
