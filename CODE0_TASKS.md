Code0 Tasks — FlowBoard Task Management
Task 1: Server Architecture & PATCH /api/tasks/:id/move Flow
Task Given: Explain the architecture of the server folder in this project, how a request like PATCH /api/tasks/:id/move flows through app.js, routes, validation middleware, controller, and Mongoose model, and list each folder's responsibility.

What It Returned: It mapped out the server folder structure (config, controllers, middleware, models, routes, tests, app.js, server.js) and traced the request lifecycle from Express middleware and route matching to validation, transition rules, MongoDB persistence, and error handling.

What I Understood (My Words): When PATCH /api/tasks/:id/move hits the server, app.js applies CORS and JSON parsing first and routes /api/tasks traffic to routes/tasks.js. There, moveRules and validate.js check that the target status is allowed and return 400 if invalid, before taskController.moveTask checks allowed status transitions, updates history and timestamps (startedAt / completedAt), saves via the Task model, or passes errors to errorHandler.js. Each folder has a clear role: config handles DB connection, routes defines endpoints and validation rules, middleware handles validation and errors, models defines schemas/virtuals, controllers holds business logic, and tests verifies API behavior.

Screenshot: ![Task 1](screenshots/code0/task1.png.png)

Task 2: Workflow Transitions, History & Cycle Time
Task Given: Trace how task status transitions (backlog, in_progress, review, done), history entries, startedAt/completedAt timestamps, and avgCycleHours in statsController.js work together in this backend.

What It Returned: It explained the allowed state map (TRANSITIONS), how every move appends { from, to, at } to history, when startedAt and completedAt are set or cleared, and how statsController.js averages cycle time in hours for completed tasks.

What I Understood (My Words): Tasks move along backlog → in_progress → review → done (with controlled back-and-forth moves like in_progress ↔ backlog/review and done → in_progress) using TRANSITIONS so invalid jumps are blocked. Every move pushes a history entry to track progression, startedAt records when work starts in in_progress (kept if already set), completedAt records completion when moved to done (and clears if moved away), and statsController.js computes avgCycleHours across finished tasks with both timestamps.

Screenshot: ![Task 2](screenshots/code0/task2.png.png)

Task 3: Validation, Error Handling & Cascade Delete
Task Given: Explain how input validation (express-validator + validate.js), centralized errorHandler.js (including Mongoose ValidationError, CastError, and 11000), and deleteProject task cleanup protect the API.

What It Returned: It broke down how route-level express-validator rules and validate.js return 400 on bad inputs, how errorHandler.js normalizes Mongoose validation/cast/duplicate errors (400 and 409) and unexpected 500 errors, and how deleteProject deletes related tasks via Task.deleteMany.

What I Understood (My Words): Input validation and validate.js act as a first line of defense by catching bad fields or invalid IDs/dates early and returning clear 400 responses before heavy DB logic runs. If a database or runtime error occurs, errorHandler.js turns ValidationError and CastError into 400, duplicate key error 11000 into 409, and unhandled issues into 500 without leaking raw internals. Also, deleteProject cleans up all tasks linked to a deleted project using Task.deleteMany so leftover orphaned tasks do not stay in MongoDB.

Screenshot: ![Task 3](screenshots/code0/task3.png.png)

Task 4: React Client State, API Layer & User Flows
Task Given: Walk through how client/src/api/client.js and the Projects, Board, and Dashboard pages fetch data, handle errors with errMsg, and update UI after creating, moving, or deleting items.

What It Returned: It explained the shared Axios instance (http://localhost:5000/api) and errMsg helper in client.js, plus how Projects, Board, and Dashboard use useEffect, state hooks, and reload functions to reflect creates, moves, deletes, and project filtering.

What I Understood (My Words): client/src/api/client.js centralizes the Axios base URL and errMsg, which extracts server error messages or shows a fallback connection error when the API is unreachable. Across Projects, Board, and Dashboard, useEffect loads initial data, and actions like adding a project/task, moving a task across columns, deleting items, or changing the project filter trigger API calls and refresh state so the UI stays in sync with the backend.

Screenshot: ![Task 4](screenshots/code0/task4.png.png)

Task 5: API Integration Tests (server/tests/api.test.js) & Edge Cases
Task Given: Review server/tests/api.test.js using Jest and Supertest, explain what each test verifies, how test DB setup/cleanup works, and what additional edge-case tests should be added.

What It Returned: It summarized the existing Supertest integration tests (project creation/listing, short-name 400 validation, task creation with backlog history, invalid vs. valid status moves, overdue stats, and cascade delete on project removal), the Jest DB lifecycle hooks, and practical edge cases to add.

What I Understood (My Words): server/tests/api.test.js uses Jest and Supertest to verify end-to-end API behavior and database state, including validation errors (400), initial task history, blocked vs. allowed workflow moves, overdue statistics, and cascade deletion when a project is deleted. Test hooks handle connecting to the test database, clearing collections between tests so tests stay isolated, and closing the connection cleanly afterward. Adding edge cases like invalid ObjectIds (400), missing resources (404), and duplicate project names (409) will make test coverage even stronger.

Screenshot: ![Task 5](screenshots/code0/task5.png.png)