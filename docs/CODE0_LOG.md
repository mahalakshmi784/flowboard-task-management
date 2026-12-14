# Code0 Development Log — FlowBoard

This log details how I used the **Code0** VS Code extension across key tasks in **FlowBoard**, how each output was verified, and what changes or rejections I made.

---

## 1. Explored and Reviewed Express Routes, Controllers, Validation Middleware, and Mongoose Schemas
* **How I used Code0:** Mapped out the backend folder structure (`routes`, `controllers`, `middleware`, `models`), reviewed request/response flow, and checked Mongoose schema fields and validation rules.
* **Verification:** Checked endpoints in Thunder Client and traced request handling in `localhost:5000`.
* **Changes / Rejections:** Simplified overly verbose helper suggestions so controllers and validation middleware stayed clear and easy to follow.

## 2. Enforced Server-Side Workflow Transitions (`backlog` → `in_progress` → `review` → `done`) and Move History Tracking
* **How I used Code0:** Reviewed stage transition logic, verified allowed stage movements (`backlog` → `in_progress` → `review` → `done`, plus reopening), and ensured every stage move appends a timestamped entry to move history.
* **Verification:** Tested valid moves, reopening flows, and invalid stage jumps via Thunder Client and the React UI (`localhost:5173`).
* **Changes / Rejections:** Kept transition rules strictly enforced on the server via the `TRANSITIONS` map and ensured status changes stay isolated to `PATCH /api/tasks/:id/move` rather than generic task updates.

## 3. Added Validation and Error Handling for Invalid IDs, Duplicate Entries, Stage-Skip Attempts, and Cascading Project Deletes
* **How I used Code0:** Helped structure clear error responses and client/server validation messages for malformed IDs, duplicate project/task cases, rejected stage skips, and cascading task deletion when a project is removed.
* **Verification:** Triggered each error case manually in the browser and through Thunder Client requests to confirm clean status codes and readable error messages.
* **Changes / Rejections:** Trimmed generic catch-all error wrappers where specific validation/error handling made debugging and UI feedback clearer.

## 4. Built and Verified Jest/Supertest Integration Tests Covering Validation, Duplicates, Stage-Skip Rejection, Full Flow, and Invalid IDs
* **How I used Code0:** Drafted and expanded Jest + Supertest integration test cases covering input validation, duplicate handling, stage-skip rejection, end-to-end task lifecycle flow, and invalid IDs.
* **Verification:** Ran the test suite (`npm test` inside `server`) and confirmed all automated tests pass.
* **Changes / Rejections:** Adjusted test assertions and setup/cleanup logic so tests remained deterministic and focused on real API behavior.

## 5. Refactored Code and Verified Dashboard Delivery Metrics (`tasks per stage`, `overdue tasks`, `done in last 7 days`, `average cycle time`)
* **How I used Code0:** Refactored repeated logic and reviewed dashboard metric calculations—`tasks per stage`, `overdue tasks`, `done in last 7 days`, and `average cycle time`.
* **Verification:** Compared seeded/test task data in `localhost:5173` against expected metric outputs and verified `isOverdue` behavior dynamically.
* **Changes / Rejections:** Kept `isOverdue` as a computed virtual field rather than storing a static/stale field, and avoided unnecessary frontend state abstractions.
