# FlowBoard: Task Flow Management for DevOps Teams

> Track work through enforced workflow stages and measure how fast your team delivers.

## 1. Description
DevOps teams juggle deployments, bug fixes and infra tasks, often scattered across chats and spreadsheets. It's hard to see what is stuck, overdue, or how long work takes. FlowBoard gives teams one place to manage projects, move tasks through a controlled workflow, and view delivery metrics.

## 2. Features
- Projects: create, list, delete (deleting removes its tasks)
- Tasks: title, priority, assignee, due date; edit and delete
- Enforced workflow: backlog → in_progress → review → done (stage skipping rejected by the server; reopening allowed)
- Activity history: every move is recorded with timestamp
- Dashboard: tasks per stage, overdue tasks, done in last 7 days, average cycle time
- Validation and friendly error messages (client and server)

## 3. Technologies Used
| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, CSS |
| Backend | Node.js, Express.js, express-validator |
| Database | MongoDB, Mongoose |
| Testing | Jest, Supertest |
| AI tooling | Code0 VS Code extension |

## 4. Architecture
flowboard_task_management/
flowboard_task_management/
├── server/
│   ├── server.js                    # Env load, DB connect & server start
│   ├── .env.example                 # Sample environment variables
│   ├── src/
│   │   ├── app.js                   # Express app, CORS, JSON & routes
│   │   ├── config/
│   │   │   └── db.js                # Mongoose connection setup
│   │   ├── models/
│   │   │   ├── Project.js           # Project schema & validations
│   │   │   └── Task.js              # Task schema, history & isOverdue
│   │   ├── controllers/
│   │   │   ├── projectController.js # Projects CRUD & cascade delete
│   │   │   ├── taskController.js    # Tasks CRUD, workflow & timestamps
│   │   │   └── statsController.js   # Metrics & cycle time calculation
│   │   ├── routes/
│   │   │   ├── projects.js          # /api/projects endpoints
│   │   │   ├── tasks.js             # /api/tasks & move endpoints
│   │   │   └── stats.js             # /api/stats endpoint
│   │   └── middleware/
│   │       ├── validate.js          # Request validation check
│   │       └── errorHandler.js      # Centralized error handling
│   └── tests/
│       └── api.test.js              # Jest & Supertest integration tests
├── client/
│   ├── vite.config.js               # Vite dev & build config
│   └── src/
│       ├── main.jsx                 # React root & router setup
│       ├── App.jsx                  # Navigation & page routes
│       ├── index.css                # Global & board styling
│       ├── api/
│       │   └── client.js            # Axios client & error helper
│       ├── components/
│       │   └── StatusBadge.jsx      # Status & priority badge
│       └── pages/
│           ├── Dashboard.jsx        # KPI summary cards
│           ├── Board.jsx            # Kanban board & task history
│           └── Projects.jsx         # Project management view
├── CODE0_TASKS.md                   # Code0 tasks, notes & screenshots
├── screenshots/
│   └── code0/                       # Task screenshots folder
└── .gitignore                       # Ignored files & folders

Key design decisions:
- Workflow rules live on the server (TRANSITIONS map), so the API can't be used to corrupt the flow.
- `status` can only change via `PATCH /api/tasks/:id/move`, never via generic update.
- `isOverdue` is a computed virtual field, so it never goes stale.

### API
| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | /api/projects | List / create |
| DELETE | /api/projects/:id | Delete project and its tasks |
| GET/POST | /api/tasks | List (filters: project, status, priority) / create |
| PUT/DELETE | /api/tasks/:id | Update / delete |
| PATCH | /api/tasks/:id/move | Move between stages (validated) |
| GET | /api/stats | Dashboard metrics |

## 5. Setup and Installation
Prerequisites: Node.js 20+, MongoDB (local or Atlas), Git.
```bash
git clone https://github.com/<username>/flowboard-task-management.git
cd flowboard-task-management
cd server && npm install && cp .env.example .env   # fill in MONGO_URI values
cd ../client && npm install
```

## 6. Running the Application
```bash
cd server && npm run seed    # optional sample data
cd server && npm run dev     # API on http://localhost:5000
cd client && npm run dev     # App on http://localhost:5173
cd server && npm test        # run tests
```

## 7. Screenshots / Demo
<img width="952" height="568" alt="dashboard png" src="https://github.com/user-attachments/assets/71f4a44e-6693-4016-8ef0-91386168b3e1" />
<img width="957" height="566" alt="board png" src="https://github.com/user-attachments/assets/abbe6e33-5eed-46f7-b02b-c9bc89181162" />
<img width="934" height="476" alt="project png" src="https://github.com/user-attachments/assets/50e2a274-3c43-4f8e-b3e9-454dbee9f5c7" />





Demo video: <link>

## 8. AI Development Experience (Code0)
I used the **Code0** VS Code extension actively across the development lifecycle—from quickly mapping out routes, controllers, and Mongoose models to reviewing edge cases, debugging invalid state transitions, drafting Jest/Supertest test cases, and refactoring repetitive logic into cleaner helpers. Rather than accepting code blindly, I verified every suggestion through manual testing in the browser (`localhost:5173`), endpoint checks in Thunder Client, and automated Jest test runs.

I also used another AI assistant earlier for high-level planning and breaking down project requirements, while treating Code0 as an implementation and review partner inside VS Code. Whenever Code0 suggested overly complex abstractions or looser state updates, I pushed back and kept the architecture focused—enforcing workflow rules strictly on the server via the `TRANSITIONS` map, keeping task stage changes isolated to `PATCH /api/tasks/:id/move`, and computing `isOverdue` dynamically as a virtual field.

## 9. Tasks Where I Used Code0
1. Explored and reviewed Express routes, controllers, validation middleware, and Mongoose schemas — [docs/CODE0_LOG.md](./docs/CODE0_LOG.md)
2. Enforced server-side workflow transitions (`backlog` → `in_progress` → `review` → `done`) and recorded move history timestamps — [docs/CODE0_LOG.md](./docs/CODE0_LOG.md)
3. Refined validation and error responses for invalid IDs, duplicate entries, stage-skip attempts, and cascading project deletes — [docs/CODE0_LOG.md](./docs/CODE0_LOG.md)
4. Wrote and verified Jest/Supertest integration tests covering validation, duplicates, stage-skip rejection, full task flow, and invalid IDs — [docs/CODE0_LOG.md](./docs/CODE0_LOG.md)
5. Refactored backend/frontend logic and verified dashboard delivery metrics (`tasks per stage`, `overdue tasks`, `done in last 7 days`, `average cycle time`) — [docs/CODE0_LOG.md](./docs/CODE0_LOG.md)

## Testing
- Automated: 7 Jest/Supertest tests (validation, duplicates, stage-skip rejection, full flow, invalid IDs)
- Manual checklist: <table of pass/fail>

## Known Limitations
- No authentication or user accounts (assignee is free text)
- No pagination
- No drag-and-drop or real-time updates
- No edit-task UI (API supports it)

## Future Improvements
JWT auth, drag-and-drop, Slack notifications, Docker + CI/CD, per-user dashboards.
