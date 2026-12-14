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
├── server/
│   ├── server.js                      # Loads .env, connects DB, starts Express on PORT
│   ├── .env.example                   # Sample env template (PORT, MONGO_URI, MONGO_URI_TEST)
│   ├── src/
│   │   ├── app.js                     # Express middleware, CORS, JSON parser & /api routes
│   │   ├── config/
│   │   │   └── db.js                  # Mongoose MongoDB connection helper
│   │   ├── models/
│   │   │   ├── Project.js             # Project schema, unique name & length constraints
│   │   │   └── Task.js                # Task schema, workflow history & isOverdue virtual
│   │   ├── controllers/
│   │   │   ├── projectController.js   # Project CRUD & cascade delete related tasks
│   │   │   ├── taskController.js      # Task CRUD, state transitions & timestamps
│   │   │   └── statsController.js     # Status counts, overdue, 7-day done & avgCycleHours
│   │   ├── routes/
│   │   │   ├── projects.js            # /api/projects endpoints & validation rules
│   │   │   ├── tasks.js               # /api/tasks & /api/tasks/:id/move endpoints
│   │   │   └── stats.js               # /api/stats endpoint
│   │   └── middleware/
│   │       ├── validate.js            # express-validator error formatter (400)
│   │       └── errorHandler.js        # Centralized handler for Mongoose/Cast/11000/500
│   └── tests/
│       └── api.test.js                # Jest + Supertest API integration tests
├── client/
│   ├── vite.config.js                 # Vite dev server & build configuration
│   └── src/
│       ├── main.jsx                   # React root mount & BrowserRouter setup
│       ├── App.jsx                    # Top nav bar & routes (/, /board, /projects)
│       ├── index.css                  # Layout, Kanban board, cards & badge styles
│       ├── api/
│       │   └── client.js              # Axios instance & errMsg error helper
│       ├── components/
│       │   └── StatusBadge.jsx        # Priority & status pill badge component
│       └── pages/
│           ├── Dashboard.jsx          # Summary KPI cards & project filter stats
│           ├── Board.jsx              # 4-column board, task actions & move history
│           └── Projects.jsx           # Project creation, list & delete flow
├── CODE0_TASKS.md                     # Code0 tasks log, own-words notes & screenshots
├── screenshots/
│   └── code0/                         # Task screenshots (task1.png.png - task5.png.png)
└── .gitignore                         # Ignores node_modules, .env & dist
<paste folder tree from Step 3>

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
