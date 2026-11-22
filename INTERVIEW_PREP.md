x# LeaveFlow — Interview Preparation

## 1. About the Project

LeaveFlow is a leave-management application for employees, managers, and HR personnel. It supports submitting leave requests, reviewing requests, approving or rejecting them, viewing leave history, checking balance information, and exposing payroll-oriented leave status.

The project is implemented as a React single-page application backed by a Java service. The current backend is intentionally lightweight: it uses in-memory repositories, Java's built-in HTTP server, Gson, and Java 17. The frontend is a React 18 application created with Create React App.

The main user workflow is:

1. A user signs in with an employee ID and password.
2. The application displays role-specific dashboard and navigation options.
3. An employee submits a leave request with dates, reason, category, and optional supporting documentation.
4. The request is saved with a generated identifier and starts in the manager-review state.
5. A manager approves the request. Requests longer than two days, or certain sick-leave requests, transition to HR for a second approval.
6. The approval module updates the employee's leave balance and the request status.
7. The frontend refreshes its local leave list and displays the updated status.

The project is technically interesting because it combines a UI-driven business workflow with an explicit approval state machine, repository abstractions, request validation in the frontend, and a payroll integration adapter. It also demonstrates important production concerns that are not yet implemented, including authentication, authorization, persistence, input validation on the server, and error handling.

## 2. Project at a Glance

| Layer | Technology / Component |
|---|---|
| Backend | Java 17, Java HTTP Server, Gson, Maven |
| Frontend | React 18, React DOM, Create React App |
| API | REST-style HTTP endpoints using Java HttpServer handlers |
| Storage | In-memory HashMap repositories |
| Business logic | Leave application, approval, policy, and payroll integration classes |
| Database / Storage | [NOT_VERIFIED_FROM_CODE] |
| AI / ML | [NOT_VERIFIED_FROM_CODE] |
| Testing | [NOT_VERIFIED_FROM_CODE] |
| Deployment | [NOT_VERIFIED_FROM_CODE] |

## 3. Repository Structure

```text
LeaveApplicationModule/
├── backend/
│   └── src/main/java/
│       ├── MainApp.java
│       ├── LeaveApplicationModule.java
│       ├── LeaveApprovalModule.java
│       ├── LeavePolicyEngine.java
│       ├── LeaveRequestDTO.java
│       ├── LeavePolicyDTO.java
│       ├── PayrollLeaveIntegration.java
│       ├── DummyLeaveRepo.java
│       ├── DummyEmployeeRepo.java
│       ├── DummyPolicyRepo.java
│       ├── ILeaveRecordRepository.java
│       ├── IEmployeeRepository.java
│       ├── ILeavePolicyRepository.java
│       ├── IPayrollLeaveIntegration.java
│       └── com/pesu/expensesubsystem/repository/
│           └── LeaveRepository.java
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── App.js
│       ├── LeaveManagementSystem.jsx
│       ├── App.css
│       ├── index.css
│       └── index.js
└── backend/src/main/java/pom.xml
```

### Backend structure

- `MainApp.java` creates the repositories, domain modules, HTTP handlers, and server routes.
- `LeaveApplicationModule.java` assigns an ID and initial manager-review state to a new request.
- `LeaveApprovalModule.java` handles the manager and HR approval stages and updates balances.
- `LeavePolicyEngine.java` provides a policy lookup and a maximum annual-leave check.
- `PayrollLeaveIntegration.java` adapts leave records to the payroll repository interface.
- The `Dummy*` classes provide hard-coded in-memory data for the current demonstration.
- The repository interfaces separate business operations from their implementations.
- `LeaveRequestDTO.java` is the shared request and response data model.
- `com.pesu.expensesubsystem.repository.LeaveRepository.java` defines the payroll-facing leave API.

### Frontend structure

- `App.js` mounts the main application component.
- `LeaveManagementSystem.jsx` contains the authentication, role-based navigation, forms, request lists, approval UI, and role-specific dashboards.
- `index.js` starts the React application.
- `App.css` and `index.css` contain styling.
- `package.json` defines React, React DOM, and Create React App dependencies.

## 4. System Architecture

```text
User
  ↓
React SPA
  ↓
Java HTTP Server
  ↓
HTTP Handler
  ↓
Domain Module
  ↓
In-memory Repository
  ↓
Leave Request / Balance / Payroll Result
  ↓
JSON Response
  ↓
React UI
```

### End-to-end request flow

1. The user enters an employee ID and password in the React login form.
2. The frontend searches its in-memory `initialEmployees` array for a matching ID and password.
3. The authenticated user is stored in React state, and the UI switches to the application screen.
4. For a leave submission, the frontend validates dates, holidays, maximum duration, balance, overlap, and documentation requirements.
5. The frontend sends a JSON request to `POST /api/leaves/apply`.
6. `ApplyHandler` parses the JSON and delegates to `LeaveApplicationModule`.
7. `LeaveApplicationModule` creates a UUID, sets the status to `PENDING_MANAGER`, and saves the request through the repository.
8. The response returns the request ID to the frontend.
9. The frontend adds the request to its local state and displays a success message.
10. For approval, the frontend calls `POST /api/leaves/approve/{requestId}`.
11. `ApproveHandler` extracts the request ID from the URL and calls `LeaveApprovalModule`.
12. The approval module checks the current status and approval requirements.
13. The request is either approved immediately or moved to `PENDING_HR` for a second approval.
14. A successful approval can deduct the requested leave days from the employee balance.
15. The request status and balance are stored in the in-memory repositories.
16. The frontend refreshes its local list after successful approval.

### Architectural characteristics

- The architecture is a simple client-server design with no separate database layer.
- The frontend and backend are not connected by a centralized API client; the frontend directly constructs URLs and calls the server.
- The backend uses asynchronous request handling only through Java's default server executor configuration. The code does not explicitly implement concurrency controls or background work.
- The repository interfaces are useful as seams, but the current implementations are in-memory maps rather than persistent storage.
- The frontend maintains local copies of employee, leave, and policy data. This creates duplicated source-of-truth behavior.
- The request model is shared across the backend API and repository layer, but it is not a database model.

## 5. Component-Level Architecture

### MainApp

**Purpose:**

Starts the Java HTTP server and wires the domain modules to their HTTP handlers.

**Input:**

Command-line arguments are accepted by `main`, but the code does not use them.

**Processing:**

- Creates the dummy repositories.
- Constructs the leave application, approval, and payroll integration modules.
- Selects the first available port from 8080 through 8090.
- Registers the five HTTP contexts.
- Starts the server with the default executor.

**Output:**

A running HTTP service and a startup message containing the selected port.

**Dependencies:**

- `HttpServer`
- `Gson`
- Dummy repositories
- Application and approval modules
- Payroll repository adapter

**Interaction:**

`MainApp` is the composition root for the backend. It connects route handlers to the domain services and repositories.

### ApplyHandler

**Purpose:**

Accepts leave-submission requests and delegates them to the leave application module.

**Input:**

A JSON body containing employee and leave information.

**Processing:**

- Handles `OPTIONS` with HTTP 204.
- Accepts only `POST`.
- Parses the body using Gson.
- Delegates to `LeaveApplicationModule.applyLeave`.
- Returns the generated request ID as JSON.

**Output:**

HTTP 200 with a JSON string, or HTTP 405 for unsupported methods.

**Dependencies:**

- `LeaveApplicationModule`
- `Gson`
- `LeaveRequestDTO`

### ApproveHandler

**Purpose:**

Accepts a request ID and starts the approval process.

**Input:**

The request ID in the URL path.

**Processing:**

- Handles `OPTIONS` with HTTP 204.
- Accepts only `POST`.
- Extracts the final path segment as the request ID.
- Calls `LeaveApprovalModule.approve`.
- Returns the string `Approved` on success.

**Output:**

HTTP 200 with a JSON response, or an HTTP error status if the handler throws an exception.

**Dependencies:**

- `LeaveApprovalModule`
- `LeaveRecordRepository`
- `EmployeeRepository`

### BalanceHandler

**Purpose:**

Returns the current leave balance for an employee.

**Input:**

The `empId` query parameter.

**Processing:**

- Accepts `GET`.
- Reads the employee ID from the query string.
- Calls `IEmployeeRepository.getLeaveBalance` with the annual leave type.
- Returns the numeric balance as JSON.

**Output:**

A JSON number containing the annual balance.

**Dependencies:**

- `IEmployeeRepository`
- `DummyEmployeeRepo`

### HistoryHandler

**Purpose:**

Returns leave requests and optionally filters them by employee ID.

**Input:**

Optional `empId` query parameter.

**Processing:**

- Accepts `GET`.
- Reads the query string and finds the `empId` parameter.
- Reads all records from the repository's in-memory map.
- Filters by employee ID when requested.
- Serializes the resulting list with Gson.

**Output:**

A JSON array of `LeaveRequestDTO` objects.

**Dependencies:**

- `ILeaveRecordRepository`
- `DummyLeaveRepo`

The handler casts the repository to `DummyLeaveRepo` to access the `db` map. This is a design coupling that would need to be removed if a different repository implementation were introduced.

### PayrollStatusHandler

**Purpose:**

Provides payroll-oriented information for an employee on a selected date.

**Input:**

The required `empId` query parameter and optional `date` query parameter.

**Processing:**

- Rejects requests without `empId` with HTTP 400.
- Defaults the date to the current local date.
- Checks whether the employee is on leave.
- Gets the leave dates for the selected date.
- Checks whether the request has travel authorization.
- Builds a JSON object containing the employee ID, date, leave status, leave-day count, and travel-authorization status.

**Output:**

A JSON object on HTTP 200.

**Dependencies:**

- `LeaveRepository`
- `PayrollLeaveIntegration`
- `ILeaveRecordRepository`

### LeaveApplicationModule

**Purpose:**

Creates a new leave request and assigns its initial state.

**Input:**

A `LeaveRequestDTO` object.

**Processing:**

- Assigns a UUID to `requestID`.
- Sets status to `PENDING_MANAGER`.
- Sets the approver role to `MANAGER`.
- Saves the request through `ILeaveRecordRepository`.

**Output:**

The generated request ID.

**Important behavior:**

The module does not currently validate dates, leave type, balance, overlap, policy, or documentation. Those checks are implemented in the frontend.

### LeaveApprovalModule

**Purpose:**

Moves a leave request through manager and HR approval stages.

**Input:**

A request ID.

**Processing:**

- Retrieves the request from the repository.
- Throws if the request does not exist.
- Handles `PENDING_MANAGER` and legacy `PENDING` states.
- Runs `requiresDualApproval` for requests longer than two days or sick leave where the employee's balance is lower than the requested duration.
- For a dual-approval request, the manager marks the request as approved by the manager and moves it to `PENDING_HR`.
- For a single-approval request, the manager checks the balance, deducts the days, and marks the request as approved.
- For `PENDING_HR`, the request must have `managerApproved` set to true. The HR stage then checks the balance unless the request is sick leave.
- The request is marked `APPROVED` after the final approval.

**Output:**

A state mutation and status update through the repository.

**Approval state model:**

```text
PENDING_MANAGER
  ├── Single approval → APPROVED
  └── Dual approval → PENDING_HR → APPROVED
```

### LeavePolicyEngine

**Purpose:**

Provides a policy lookup for an employee and validates annual leave duration.

**Input:**

An employee ID and a `LeaveRequestDTO`.

**Processing:**

- Retrieves a `LeavePolicyDTO` through `ILeavePolicyRepository`.
- Throws if no policy exists.
- Compares `numberOfDays` with `annualMaxDaysPerYear`.

**Output:**

A boolean result.

The current implementation is not connected to `MainApp`. `DummyPolicyRepo` always returns a new `LeavePolicyDTO` with a default annual maximum of 10 days.

### PayrollLeaveIntegration

**Purpose:**

Provides payroll-facing methods over the leave record repository.

**Input:**

An employee ID, a date, or a date range.

**Processing:**

- `isEmployeeOnLeave` finds an active request containing the date.
- `getLeaveDates` expands overlapping leave requests into unique dates within the requested range.
- `hasTravelAuthorization` checks whether an active leave request has category `Special`.
- Rejected and cancelled requests are excluded.

**Output:**

A boolean or a list of `LocalDate` values.

### DummyLeaveRepo

**Purpose:**

Stores leave requests in the current in-memory implementation.

**Input:**

Leave request data and request IDs.

**Processing:**

- Uses a `HashMap<String, LeaveRequestDTO>`.
- Saves requests by generated ID.
- Retrieves requests by ID.
- Checks overlap by comparing date ranges.
- Updates request status and comments.
- Filters requests by employee.

**Output:**

The stored request, a status update result, or a filtered list.

### DummyEmployeeRepo

**Purpose:**

Provides seeded employee balances.

**Input:**

An employee ID, leave type, and balance delta.

**Processing:**

- Stores balances in a `HashMap<String, Double>`.
- Seeded values include EMP001 through EMP005.
- Returns zero when an employee is unknown.
- Adds a delta when a request is approved.

**Output:**

A numeric balance or an updated balance value.

### DummyPolicyRepo

**Purpose:**

Returns a default policy object.

**Input:**

An employee ID.

**Processing:**

Returns a new `LeavePolicyDTO` without using the employee ID.

**Output:**

A default policy with an annual maximum of 10 days.

### LeaveRequestDTO

**Purpose:**

Represents the request object passed through the API and repositories.

**Important fields:**

- `requestID`: generated UUID on submission.
- `empID` and `empName`: employee identity.
- `leaveType`: annual, sick, casual, or maternity.
- `startDate` and `endDate`: leave range.
- `numberOfDays`: calculated duration.
- `status`: request workflow state.
- `reason`: employee-provided reason.
- `requestCategory`: standard, emergency, or special.
- `documentName` and `documentBase64`: supporting document metadata and encoded content.
- `approverRole`: manager or HR role currently responsible for approval.
- `comments`: approval or rejection comments.
- `managerApproved`: marks whether the manager has completed the first stage.

## 6. Important Design Decisions

### Q: Why did you choose Java's built-in HTTP server?

**Answer:**

The project uses `com.sun.net.httpserver.HttpServer` because it provides a small, dependency-light HTTP server without requiring an external application server. The request handlers are simple classes and the server naturally supports the current REST-style routes.

**Alternative considered:**

A framework such as Spring Boot or Spark could provide routing, request mapping, and lifecycle management.

**Why it was not chosen:**

The current code is a small demonstration and does not need framework-level features. Using the built-in server also avoids additional deployment and dependency complexity.

**Benefits:**

- No external server process is required.
- The code is easy to inspect.
- The HTTP routes are explicit.

**Trade-offs:**

- Routing, validation, authentication, and error handling are implemented manually.
- There is no framework-level security or dependency-injection support.
- Production REST APIs would usually use a framework or a managed server.

**When I would change it:**

I would move to a framework such as Spring Boot when authentication, persistence, validation, logging, and production API conventions become important.

### Q: Why are repositories represented by interfaces?

**Answer:**

The interfaces separate request handling and business logic from storage implementations. The use of `ILeaveRecordRepository`, `IEmployeeRepository`, and `ILeavePolicyRepository` allows a future database implementation to replace the current dummy classes without changing the domain modules.

**Alternative considered:**

The domain modules could directly use maps or database calls.

**Why it was not chosen:**

Direct storage access would couple business logic to a particular implementation and make future persistence harder to introduce.

**Benefits:**

- Clear dependency boundaries.
- Easier replacement of storage implementations.
- Potential testing with controlled repository implementations.

**Trade-offs:**

- The current dummy implementations make the interfaces appear more production-ready than they are.
- The application still has no persistent implementation.
- Some handlers directly depend on concrete repository details, reducing the abstraction's value.

**When I would change it:**

I would move the history handler to an interface-level method and remove the cast to `DummyLeaveRepo` before introducing a real database.

### Q: Why did the project use in-memory repositories?

**Answer:**

The in-memory repositories make the application runnable without a database and allow the current workflow to be demonstrated quickly.

**Alternative considered:**

A relational database such as PostgreSQL could persist requests and balances.

**Why it was not chosen:**

No database configuration or persistence requirements are present in the current repository.

**Benefits:**

- Easy local setup.
- Fast request and approval demonstrations.
- No database dependency or migration process.

**Trade-offs:**

- Data is lost when the process stops.
- Concurrent access is not protected by a real database transaction.
- There is no durable audit trail or recovery behavior.

**When I would change it:**

I would introduce a persistent database before using the system for real employee records or financial leave balances.

### Q: Why does the frontend perform validation before calling the backend?

**Answer:**

The frontend provides immediate feedback for common workflow errors and prevents the user from submitting invalid requests. It checks required fields, date ordering, public holidays, maximum duration, available balance, overlapping requests, and documentation requirements.

**Alternative considered:**

All validation could be performed only in the backend.

**Why it was not chosen:**

The current backend does not contain a centralized validation layer, and the frontend implementation already provides a useful user experience.

**Benefits:**

- Faster feedback.
- Clearer user-facing messages.
- Better interaction design.

**Trade-offs:**

- Client-side rules can be bypassed by a direct API caller.
- The frontend and backend can drift into different business rules.
- The backend has no equivalent validation for the submitted request.

**When I would change it:**

I would move the critical rules into backend validation services and keep the frontend validation as a convenience layer.

### Q: Why is the approval flow dual-stage?

**Answer:**

The system uses manager approval as the first stage and HR approval as the second stage for requests longer than two days or certain sick-leave scenarios. The manager's approval is recorded before the request reaches HR.

**Alternative considered:**

All requests could be approved by one role or directly by HR.

**Why it was not chosen:**

The current implementation explicitly models a manager-to-HR workflow.

**Benefits:**

- Separates operational and administrative review.
- Preserves approval history.
- Supports role-specific workflows.

**Trade-offs:**

- The workflow requires two state transitions.
- The current API accepts approval calls without authentication or role checks.
- The frontend's role behavior is not enforced on the backend.

**When I would change it:**

I would enforce the role and workflow state in the backend and make the approval endpoint reject unauthorized users.

### Q: Why does the payroll adapter expose leave dates?

**Answer:**

The adapter provides a payroll-compatible interface for checking whether an employee is on leave, listing leave dates, and determining travel authorization.

**Alternative considered:**

The payroll component could directly use the leave repository.

**Why it was not chosen:**

The `LeaveRepository` interface provides a stable contract for an external payroll subsystem.

**Benefits:**

- Keeps payroll code independent of the current request model.
- Allows alternate leave storage implementations.
- Makes payroll queries easy to understand.

**Trade-offs:**

- The integration is not connected to a real payroll service.
- The leaf date calculation is a simple in-memory loop.
- The implementation currently does not expose an authenticated or transactional boundary.

## 7. Core Algorithms / Models

### Leave Duration Calculation

**Purpose:**

Calculate the number of calendar days in a leave range.

**Input:**

Start and end date strings.

**How it works:**

The frontend uses `Math.ceil((end - start) / millisecondsPerDay) + 1`.

**Output:**

The inclusive number of days.

**Why it was used:**

The calculation is used for policy limits, balance checks, document requirements, and request display.

**Limitation:**

The calculation uses JavaScript `Date` parsing and does not explicitly normalize time zones or validate ISO date formats before subtraction. The backend does not calculate the duration when a request is submitted.

### Leave Overlap Detection

**Purpose:**

Detect whether a new request overlaps an existing request.

**Input:**

Employee ID, start date, and end date.

**How it works:**

The frontend checks existing leave records that are neither rejected nor cancelled. It considers an overlap when the new start is not after the existing end and the new end is not before the existing start.

**Output:**

A boolean overlap result.

**Why it was used:**

The application prevents employees from submitting conflicting leave requests.

**Limitation:**

The check is implemented only in the frontend. The repository contains an overlap helper, but the application module does not call it.

### Approval State Machine

**Purpose:**

Control the lifecycle of a leave request.

**Input:**

The current request status and number of days.

**How it works:**

- New requests begin at `PENDING_MANAGER`.
- Requests requiring HR move to `PENDING_HR` after manager approval.
- Final approval sets `APPROVED`.
- Rejected or cancelled requests are separate terminal states.

**Output:**

A new request status and associated comments.

**Why it was used:**

The state model makes the approval responsibility and workflow visible.

**Limitation:**

The backend does not validate who can approve the request. Any caller can submit an approval request for any ID.

### Payroll Date Expansion

**Purpose:**

Expand an active leave request into individual dates within a requested range.

**Input:**

Employee ID, start date, and end date.

**How it works:**

The implementation intersects the requested range with each active leave range, iterates every date, and uses a `HashSet` to remove duplicates.

**Output:**

A list of unique dates.

**Why it was used:**

The payroll adapter needs a list of leave dates rather than a single boolean result.

**Limitation:**

The current implementation does not support multiple date ranges per API call, and it still reads from the in-memory repository.

### Balance Deduction

**Purpose:**

Reduce an employee's leave balance after approval.

**Input:**

Employee ID, leave type, and requested number of days.

**How it works:**

The approval module checks the current balance, then subtracts the requested days from the repository's balance map.

**Output:**

An updated balance value.

**Why it was used:**

The balance represents the available leave days used by the frontend.

**Limitation:**

The balance implementation ignores the leave type in `DummyEmployeeRepo`; it stores one numeric balance per employee. This means the current code does not model separate annual, sick, casual, and maternity balances despite the frontend's balance structure.

## 8. Data Pipeline

The current system does not have a training, prediction, or ETL pipeline. It has a request data pipeline with the following stages:

```text
Frontend Form
  ↓
Client-side Validation
  ↓
JSON Serialization
  ↓
HTTP Request
  ↓
Backend JSON Deserialization
  ↓
Request Assignment
  ↓
In-memory Persistence
  ↓
Approval Processing
  ↓
Balance Update
  ↓
JSON Response
  ↓
Frontend State Update
```

### Input validation

The frontend validates the following before submission:

- Required dates and reason.
- End date is not before start date.
- Start date is not a configured public holiday.
- Requested duration does not exceed the configured maximum for the leave type.
- The employee has enough leave balance.
- The request does not overlap a non-rejected, non-cancelled request.
- Supporting documentation is present when required by the frontend rules.

### Data transformation

The frontend calculates `numberOfDays` and sends the request fields as JSON. The backend generates `requestID`, status, and approver role. The approval module updates the request status and employee balance.

### Missing data and storage behavior

- Missing or incomplete request fields are not validated on the backend.
- Documentation is sent as a filename and Base64 string; it is not stored in a separate file or object store.
- The current repository stores the complete DTO object in a map.
- There is no migration, normalization, deduplication, or audit history beyond the DTO fields and status comments.
- There is no data leakage prevention layer because the system has no persistence or database.

## 9. API Architecture

### API summary

| Method | Endpoint | Purpose | Input | Output |
|---|---|---|---|---|
| POST | `/api/leaves/apply` | Create a leave request | JSON `LeaveRequestDTO` | JSON request ID |
| POST | `/api/leaves/approve/{requestId}` | Approve a leave request | Request ID in URL | JSON `Approved` |
| GET | `/api/leaves/balance?empId=...` | Get annual leave balance | Employee ID query parameter | JSON number |
| GET | `/api/leaves/history?empId=...` | Get leave history | Optional employee ID query parameter | JSON array |
| GET | `/api/payroll/status?empId=...&date=...` | Get payroll leave status | Employee ID and optional date | JSON object |

### POST /api/leaves/apply

**Purpose:**

Creates a new leave request and returns its identifier.

**Request:**

```json
{
  "empID": "EMP001",
  "empName": "Ananya Sharma",
  "leaveType": "Annual",
  "startDate": "2026-10-10",
  "endDate": "2026-10-12",
  "numberOfDays": 3,
  "reason": "Family travel",
  "requestCategory": "Standard",
  "documentName": null,
  "documentBase64": null,
  "approverRole": "MANAGER",
  "status": "PENDING_MANAGER"
}
```

**Processing:**

- Parses the request as Gson.
- Generates a UUID.
- Overrides the status and approver role.
- Saves the request to the repository.

**Response:**

```json
"<request-id>"
```

**Failure cases:**

- The handler does not validate malformed JSON.
- The handler does not validate missing required fields.
- The handler does not return a structured error object.
- Exceptions from the application module are not caught in the route handler.
- The route does not enforce authentication or role checks.

### POST /api/leaves/approve/{requestId}

**Purpose:**

Approve a leave request according to the manager or HR stage.

**Request:**

The request ID in the URL path.

**Processing:**

- Retrieves the request by ID.
- Checks its current status.
- Runs the dual-approval decision.
- Updates the request status.
- Deducts leave days from the balance when approval is completed.

**Response:**

```json
"Approved"
```

**Failure cases:**

- Missing request ID returns the current handler behavior, which is not defined by this code.
- Unknown request IDs throw `REQUEST_NOT_FOUND`.
- Requests in an invalid state throw `LEAVE_NOT_PENDING_APPROVAL`.
- HR approval without manager approval throws `MANAGER_APPROVAL_REQUIRED_FIRST`.
- Insufficient balance throws `INSUFFICIENT_LEAVE_BALANCE`.
- The handler does not translate these exceptions into stable HTTP status codes.

### GET /api/leaves/balance

**Purpose:**

Return the annual leave balance for an employee.

**Request:**

```text
/api/leaves/balance?empId=EMP001
```

**Processing:**

- Reads `empId` from the query string.
- Calls the employee repository.
- Returns a JSON number.

**Response:**

```json
10.0
```

**Failure cases:**

- Missing `empId` causes an array-index exception.
- Unknown employees return zero because of `getOrDefault`.
- The API does not authenticate the caller or verify employee identity.

### GET /api/leaves/history

**Purpose:**

Return all leave requests or those for a specific employee.

**Request:**

```text
/api/leaves/history
/api/leaves/history?empId=EMP001
```

**Processing:**

- Reads the optional employee ID.
- Extracts all requests from the in-memory repository.
- Filters the list when an employee ID is supplied.
- Serializes the result as JSON.

**Response:**

A JSON array of request objects.

**Failure cases:**

- The handler does not validate query parameter decoding.
- It does not enforce authorization or role-based visibility.
- The handler uses a concrete `DummyLeaveRepo` cast instead of an interface method.

### GET /api/payroll/status

**Purpose:**

Return leave and travel-authorization status for payroll processing.

**Request:**

```text
/api/payroll/status?empId=EMP001&date=2026-10-10
```

**Processing:**

- Requires `empId`.
- Defaults `date` to the current date.
- Parses the date with `LocalDate.parse`.
- Checks current leave status and travel authorization.
- Calculates the number of leave dates for the selected date.

**Response:**

```json
{
  "empId": "EMP001",
  "date": "2026-10-10",
  "onLeave": false,
  "leaveDays": 0,
  "workLeave": false
}
```

**Failure cases:**

- Missing `empId` returns HTTP 400 with a plain-text-like JSON string.
- Invalid date values cause `DateTimeParseException`.
- There is no retry, fallback, or structured error response.

### CORS behavior

Every handler calls `applyCors` and sets:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Headers: Content-Type`
- `Access-Control-Allow-Methods: GET,POST,OPTIONS`

This permits cross-origin requests from any origin. It does not configure credentials or restrict the allowed origin list.

## 10. Concurrency / Performance

The current backend does not explicitly use threads, tasks, executors, queues, caching, or asynchronous processing. `HttpServer` is created with `server.setExecutor(null)`, which uses the server's default executor behavior.

The in-memory repository uses `HashMap`, which is not synchronized. If multiple HTTP requests are handled concurrently, the map can be accessed by multiple threads. The implementation does not contain:

- A lock or concurrent map.
- A request-level transaction.
- A database connection pool.
- A cache.
- A rate limiter.
- A timeout configuration.
- Cancellation handling.
- Background job processing.
- A request queue.

The frontend uses an array of 11 local API bases and tries each one until a request succeeds. This is a retry mechanism for service discovery, but it is not a production retry policy because it does not distinguish network failures, HTTP errors, timeout behavior, or request safety.

The payroll date expansion loops over every date in the requested range. For a large request range, this can become expensive because the implementation iterates date by date and performs a repository scan for every request.

## 11. Evaluation / Testing

No automated test files were found in the repository. The Maven build contains no test dependency, and the frontend package includes Create React App's test script but no test source files were found.

The current project therefore has no verified:

- Unit tests.
- Integration tests.
- API tests.
- End-to-end tests.
- Model evaluation.
- Performance tests.
- Regression tests.
- Test count or coverage metric.

The frontend contains validation logic but it is not covered by a test suite. The backend approval behavior is also not covered by tests.

The following behavior should be tested before production use:

- Applying a valid request.
- Applying a request with an invalid date range.
- Applying a request outside the policy limit.
- Applying a request with insufficient balance.
- Applying a request that overlaps an approved or pending request.
- Managing a single-approval request.
- Managing a dual-approval request.
- Rejecting a request in an invalid state.
- Approving a request without manager approval.
- Handling an unknown request ID.
- Handling malformed JSON.
- Handling invalid dates.
- Testing concurrent approval and balance updates.
- Testing the payroll date expansion boundaries.

## 12. Security

### Implemented security

The repository does not implement a complete authentication or authorization system. The frontend has an ID/password login check against a hard-coded employee array, but the backend does not verify credentials.

The following security controls are present or partially present:

- CORS headers are set for every route.
- The frontend checks a password before displaying the application screen.
- The application uses HTTPS only if the frontend server is configured separately; no HTTPS configuration is present in the repository.
- Input data is serialized with Gson.
- The frontend calculates dates and validates basic form fields before sending requests.

### Not implemented

The current system does not provide:

- Server-side authentication.
- Server-side authorization.
- Role checks for manager or HR approval.
- Password hashing or secure credential storage.
- Session management or token validation.
- CSRF protection.
- Rate limiting.
- Input validation on the backend.
- SQL injection protection because there is no SQL database.
- File upload size or content validation.
- Secret management.
- Audit logging.
- Data encryption at rest.
- TLS configuration.
- API key or service-to-service authentication.
- Authorization based on employee ID, role, and request ownership.

### Security risks in the current implementation

- The frontend login credentials are exposed in source code and contain plaintext passwords.
- Any caller can invoke the approval endpoint without proving identity or role.
- Any caller can retrieve all leave history.
- Any caller can retrieve an employee's balance.
- Any caller can invoke the payroll status endpoint.
- The API allows arbitrary `empID` values in submitted requests.
- The approval endpoint accepts a request ID but does not verify that the caller is the correct manager or HR role.
- The CORS policy uses a wildcard origin.
- The API has no request-body size limit or file validation.
- The document is stored as Base64 in the request object without server-side validation.
- Exceptions are not mapped to safe HTTP responses, which may expose internal error details through runtime behavior.

### FUTURE IMPROVEMENT: security

Before production use, the system should:

1. Store credentials in a secure, hashed form outside the frontend bundle.
2. Authenticate every API request using a short-lived token or session.
3. Authorize the caller against the request's approver role and ownership.
4. Move role checks into the backend.
5. Validate all request fields on the server.
6. Enforce request limits and content types.
7. Configure a restricted CORS policy.
8. Add rate limiting and request logging.
9. Use HTTPS and secure cookie handling.
10. Store documents in a controlled object store with strict size and type limits.
11. Encrypt sensitive data at rest.
12. Return stable, sanitized error responses.

## 13. AI / ML / LLM / RAG / Explainability

This project does not contain an AI, ML, LLM, RAG, model-training, or explainability component.

The repository does not use:

- A language model.
- An embedding model.
- A vector database.
- Semantic search.
- A model training pipeline.
- Prediction logic.
- LLM prompting.
- AI-generated summaries.
- SHAP, LIME, or another explainability framework.

The existing payroll and leave logic is deterministic business logic. It is not based on a model or generated output.

## 14. Real Bugs / Challenges Fixed

No genuine fixed bug history is available in the repository. No test files, comments, Git history, or documented bug reports were found.

The following implementation challenges are visible in the code, but they are not verified as previously fixed bugs:

### Request Validation Is Split Across Layers

**Symptom:**

The frontend can validate a request, but a direct API caller can bypass those checks.

**Root Cause:**

The backend `LeaveApplicationModule` does not invoke the policy engine or perform validation.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

Critical business rules should be enforced in the backend even when the frontend also provides validation.

### Status and Role Can Drift

**Symptom:**

A request can contain a status or approver role that does not match the expected workflow.

**Root Cause:**

The API accepts the complete DTO and the application module overwrites only some fields. The backend does not validate the supplied status, approver role, or manager-approval flag.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

The server should construct the workflow state from trusted domain rules rather than accepting it from the client.

### Supplier and Backend State Are Not Synchronized

**Symptom:**

The frontend's local state may differ from the backend's in-memory state after an approval or rejection.

**Root Cause:**

The frontend shows immediate local changes for rejection and cancellation, while successful approval is refreshed from the server. The backend returns only a success message and does not return the updated request.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

A single source of truth and a consistent server response make state transitions easier to reason about.

### History Handler Depends on a Concrete Repository

**Symptom:**

The history handler cannot use a repository implementation that does not expose the `db` map.

**Root Cause:**

`HistoryHandler` casts `ILeaveRecordRepository` to `DummyLeaveRepo` and accesses its internal map.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

HTTP handlers should depend on repository interfaces rather than internal implementation details.

### Missing Query Parameter Handling

**Symptom:**

`/api/leaves/balance?empId=` can fail because the code indexes the query split result without checking that the parameter exists.

**Root Cause:**

The handler assumes the query string contains `empId=`.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

Every public endpoint should validate required parameters and return a controlled error response.

### Balance Data Model Is Not Type-Specific

**Symptom:**

The frontend expects separate annual, sick, casual, and maternity balances, but the backend stores one numeric value per employee.

**Root Cause:**

`DummyEmployeeRepo` uses `HashMap<String, Double>` and the backend approval module passes the leave type but does not use it in storage.

**Fix:**

[BUG_NOT_VERIFIED]

**How it was verified:**

[NOT_VERIFIED_FROM_CODE]

**Lesson learned:**

The domain model should reflect leave types explicitly when those types have independent limits and balances.

## 15. Important Trade-offs

### In-memory storage versus persistent storage

**Option A:**

Use the current in-memory `HashMap` repositories.

**Option B:**

Use a relational database with transactions and durable records.

**Chosen:**

The current project uses in-memory storage.

**Why:**

It supports a local demonstration without database setup.

**Downside:**

Data disappears when the process stops and concurrent access is not protected by a database transaction.

**When I would change it:**

I would introduce a persistent database before using it for real employee records.

### Java HTTP Server versus a web framework

**Option A:**

Use Java's built-in HTTP server.

**Option B:**

Use Spring Boot or another web framework.

**Chosen:**

The built-in HTTP server is used.

**Why:**

It preserves the small, dependency-light architecture.

**Downside:**

Routing, validation, security, and standard APIs are implemented manually.

**When I would change it:**

I would adopt a framework when production security, validation, API documentation, and lifecycle management become required.

### Frontend validation versus backend validation

**Option A:**

Validate only in the frontend.

**Option B:**

Validate in the backend and optionally duplicate checks in the frontend.

**Chosen:**

Validation exists in the frontend.

**Why:**

It provides immediate feedback to users.

**Downside:**

Direct API callers can bypass the rules.

**When I would change it:**

I would make the backend the authoritative validation layer and retain frontend checks for user experience.

### One repository versus multiple repositories

**Option A:**

Use one large repository with all leave operations.

**Option B:**

Use separate repositories for records, employees, and policies.

**Chosen:**

The project uses separate interfaces and dummy implementations.

**Why:**

It separates concerns and makes future storage changes easier.

**Downside:**

The interfaces are not fully used because some handlers depend on concrete repository details.

**When I would change it:**

I would use one consistent repository interface for all request operations and move the history handler to a non-concrete method.

### Client-side role behavior versus backend role enforcement

**Option A:**

Trust the frontend role selection.

**Option B:**

Enforce role and ownership checks on the server.

**Chosen:**

The frontend determines role-specific navigation and actions.

**Why:**

It gives users a focused interface.

**Downside:**

The backend cannot guarantee that a user is authorized.

**When I would change it:**

I would enforce roles on the server and make the frontend consume authorization results.

### One in-memory map versus typed persistence

**Option A:**

Use a map to store the DTO directly.

**Option B:**

Use a normalized database schema and an ORM or repository mapping.

**Chosen:**

The current project uses a map.

**Why:**

It is simple and requires no database dependency.

**Downside:**

The model is not normalized and no relational constraints exist.

**When I would change it:**

I would add unique request IDs, foreign keys, status constraints, and transaction boundaries.

## 16. Honest Limitations

### No persistent storage

The repository uses in-memory maps. Requests and balances are lost when the application process restarts.

**Impact:**

The system cannot support durable records, recovery, auditing, or multi-instance deployment.

**Possible improvement:**

Use a database and a transactional repository.

### No server-side authentication

The frontend login is not verified by the backend.

**Impact:**

Any caller can invoke the API and access data that is exposed by the routes.

**Possible improvement:**

Add token-based authentication and server-side identity checks.

### No server-side authorization

The approval route does not check manager or HR identity.

**Impact:**

Anyone who knows a request ID can call the approval endpoint.

**Possible improvement:**

Authorize the request ID, current role, and workflow state before changing the record.

### No backend validation

The backend does not validate dates, leave types, policy limits, balance, document type, or request ownership.

**Impact:**

Invalid requests can be submitted through the API.

**Possible improvement:**

Add a validated domain command and centralized business-rule service.

### Duplicate business rules

The frontend contains the main validation and policy rules, while the backend contains a partial duplicate policy interface and approval logic.

**Impact:**

The two layers can produce different results.

**Possible improvement:**

Move the authoritative rules into backend services and test them independently.

### No database or transaction boundary

The balance update and request status update are separate map operations.

**Impact:**

A failure between them can leave inconsistent state.

**Possible improvement:**

Use a transaction or a single atomic update that changes both the request and balance.

### Frontend copies data

The React application keeps employees, balances, and leave records in component state and seeded arrays.

**Impact:**

The UI can become stale and may disagree with backend state.

**Possible improvement:**

Use a centralized API client, server-provided state, and explicit synchronization.

### No automated tests

No test source files or test dependencies were found.

**Impact:**

Business rules and API behavior are not protected from regression.

**Possible improvement:**

Add unit, integration, and API tests for approval and validation workflows.

### No deployment configuration

The project does not contain deployment manifests, environment configuration, Docker configuration, or a production startup process.

**Impact:**

The system cannot be deployed or operated as a complete production application from the repository alone.

**Possible improvement:**

Add build, containerization, environment configuration, logging, metrics, and deployment automation.

### No documented API contract

The API is implied by handlers rather than represented by a formal specification.

**Impact:**

Clients may not know error behavior, authentication requirements, or data requirements.

**Possible improvement:**

Add OpenAPI documentation and contract tests.

### No realistic role data source

The frontend contains hard-coded employee roles and passwords.

**Impact:**

Role behavior cannot be controlled by an administrator.

**Possible improvement:**

Move employee and role data to a managed identity system or database.

## 17. Scalability

### What happens if the system becomes 10× larger?

#### Data volume

The current in-memory maps would grow with every request and employee. A 10× increase could cause increased memory use and longer scans. The ownership and balance data would need a persistent store.

#### Requests

The Java server would receive more concurrent requests. Without authentication, rate limiting, request quotas, or a controlled executor, high request volume could reduce availability.

#### CPU

The current payroll date expansion performs a repository scan and date iteration per call. A larger number of requests and longer date ranges could increase CPU usage.

#### Memory

The request map, employee balance map, and frontend state all retain data in memory. The current design does not have a cache, eviction policy, or bounded request retention.

#### Storage

The system has no durable storage. A production version would need request history, document storage, user records, balance history, and audit records.

#### Database

There is no database. A real system would need indexed employee, request, status, date-range, and approval queries.

#### Caching

There is no cache. A future cache could reduce repeated balance and history reads, but it must not become the source of truth for approval state.

#### Queues

There is no queue or background worker. Approval and notification work is synchronous with the HTTP request.

#### Load balancing

There is no load balancer or multi-instance configuration. A single Java process would become the operating bottleneck.

#### Horizontal scaling

The current process has no durable shared state. Horizontal replicas would not reliably share requests, balances, or approval state.

#### Background processing

The future system could use a queue for notifications, payroll updates, document processing, and audit writes.

### What would you change first?

1. Replace the in-memory stores with a persistent database and transaction boundary.
2. Add authentication and authorization to every API route.
3. Move business validation into backend services.
4. Add role and workflow checks for approval.
5. Add a consistent request and error response model.
6. Add concurrency controls and request timeouts.
7. Add indexes and date-range queries for leave history.
8. Add audit logging for approval and balance changes.
9. Add a queue for background notification or payroll work.
10. Add load balancing and deployment configuration.
11. Add automated tests before increasing capacity.

## 18. Failure Scenarios

### Invalid input is received

The frontend may reject common invalid values, but the backend has no validated request contract. A malformed or incomplete request can reach the application module or cause an exception.

Actual behavior:

- No consistent validation response is implemented.
- The handler does not catch exceptions.
- The response behavior depends on the Java HTTP server runtime.

Recommended behavior:

- Return HTTP 400 with a structured error object.
- Validate fields before changing any state.

### An API fails

The frontend retries across 11 API bases for each request. If all bases fail, it reports a generic error and does not update the request list.

Actual behavior:

- `apiFetch` retries each configured base.
- The frontend does not distinguish connection failures from HTTP failures.
- The backend does not define a stable error response.

Recommended behavior:

- Use a single configured API origin.
- Retry only safe requests.
- Apply bounded timeouts.
- Return stable error codes.

### A model fails

A model does not exist in this project.

Actual behavior:

[NOT_VERIFIED_FROM_CODE]

### A model times out

A model does not exist in this project.

Actual behavior:

[NOT_VERIFIED_FROM_CODE]

### Database or storage fails

The current storage is an in-memory map, so there is no database connection failure path.

Actual behavior:

- Repository operations can throw runtime exceptions.
- The application does not handle them at the route level.
- The map is not protected against concurrency failures.

Recommended behavior:

- Catch repository failures at the service boundary.
- Return a controlled error response.
- Log the failure without exposing internal details.

### External API fails

No external API is used by the current backend. The payroll integration is an in-process interface.

Actual behavior:

[NOT_VERIFIED_FROM_CODE]

### Unexpected document data is uploaded

The frontend records a file name and Base64 content, but the backend does not validate the file type, size, decoded content, or storage path.

Actual behavior:

- The document is sent as a string in JSON.
- The data is stored in the request object in memory.
- The frontend can preview a file using the filename and Base64 data.

Recommended behavior:

- Validate file size and MIME type.
- Decode and store files through a controlled object store.
- Quarantine or reject unsafe content.

### A dependency becomes unavailable

The backend depends on Gson and Spark through Maven. The active HTTP path uses Gson and Java's built-in server. Spark is declared but not used by the current application code.

Actual behavior:

- The application cannot start if the required dependency is missing or incompatible.
- No dependency health or fallback behavior exists.

Recommended behavior:

- Pin and verify dependencies.
- Add dependency scanning and SBOM generation.
- Use a production build that remains reproducible.

## 19. Rapid-Fire Technical Q&A

### Architecture

### Q: What is the architecture of the application?

**Answer:**

The frontend is a React SPA that calls a Java HTTP server. The server registers handlers for leave application, approval, balance, history, and payroll status routes. The handlers call business modules and repository interfaces. Current repositories are in-memory maps, so the application does not have a persistent database.

### Q: Why does the frontend use a separate API base array?

**Answer:**

The frontend tries 11 local API ports from 8080 through 8090. This allows the application to find a server that is already running on one of those ports. It is a simple discovery mechanism, not a production load-balancing strategy.

### Q: What is the composition root?

**Answer:**

`MainApp` is the composition root. It creates the repositories, application modules, and handlers, then registers them with the HTTP server.

### Backend

### Q: How does a leave request get created?

**Answer:**

The frontend sends a JSON request to `POST /api/leaves/apply`. `ApplyHandler` deserializes the DTO, and `LeaveApplicationModule` assigns a UUID, sets the status to `PENDING_MANAGER`, and saves the request through the repository.

### Q: What does the approval module do?

**Answer:**

The approval module retrieves the request, checks whether it needs a second approval, and transitions the request through the manager and HR stages. After final approval, it deducts the requested days from the employee's balance.

### Q: How is a request determined to need HR approval?

**Answer:**

A request requires dual approval when it contains more than two days or when the employee has insufficient sick-leave balance for the requested duration. The manager approves the request first, then HR approves it in the second stage.

### Q: What happens when a request is not found?

**Answer:**

The approval module throws `REQUEST_NOT_FOUND` when the repository returns null. The current route handler does not convert this exception into a defined HTTP response.

### Q: Why does the policy engine exist separately?

**Answer:**

The policy engine provides a repository-backed lookup and a maximum annual leave check. It is currently not connected to the active request-submission path.

### Frontend

### Q: How does the user sign in?

**Answer:**

The frontend compares the entered employee ID and password against a hard-coded employee list. The login check is client-side and does not call a backend authentication API.

### Q: Why does the frontend show different navigation for employees, managers, and HR?

**Answer:**

The role is read from the seeded employee object. Employees see their own leaves and application workflow, managers see team requests, and HR sees all requests and policy information.

### Q: How does the frontend prevent duplicate leave requests?

**Answer:**

It checks existing leaves and rejects overlapping non-rejected, non-cancelled requests. The backend does not currently call the repository overlap helper.

### Q: How does the frontend calculate leave duration?

**Answer:**

It calculates an inclusive number of calendar days by dividing the date difference by milliseconds per day and adding one.

### Q: How does the frontend handle documents?

**Answer:**

The user can upload a file, and the frontend reads it as Base64. The file name and Base64 value are included in the request payload. The frontend may preview the document when the request is displayed.

### Database

### Q: What database is used?

**Answer:**

No database is used in the current implementation. The repository uses in-memory `HashMap` objects.

### Q: What happens when the process restarts?

**Answer:**

In-memory request and balance data is lost.

### Q: Are database transactions used?

**Answer:**

No. The map operations are not protected by a transaction, and the balance update and status update are not grouped into one atomic operation.

### APIs

### Q: What are the five API routes?

**Answer:**

The application exposes leave application, leave approval, leave balance, leave history, and payroll status endpoints.

### Q: Why does the balance endpoint return a number?

**Answer:**

The endpoint directly serializes the numeric result from `IEmployeeRepository`.

### Q: What is the payroll status response?

**Answer:**

The response contains the employee ID, selected date, whether the employee is on leave, the number of leave dates, and whether the employee has travel authorization.

### Q: Which methods are supported by the handlers?

**Answer:**

The application and approval routes support POST and OPTIONS. The balance, history, and payroll status routes support GET and OPTIONS.

### ML / AI

### Q: Does this project use AI or ML?

**Answer:**

No. It contains deterministic business logic and no model, training data, inference pipeline, or LLM integration.

### Q: Is the payroll decision model-based?

**Answer:**

No. Payroll leave status is produced by direct date-range checks over the leave records.

### Security

### Q: How is authentication implemented?

**Answer:**

The frontend checks a username and password against a hard-coded list. The backend does not authenticate requests.

### Q: How is authorization implemented?

**Answer:**

The frontend restricts navigation by role, but the backend does not enforce those roles. A direct API caller can bypass the UI restrictions.

### Q: Is CORS restricted?

**Answer:**

Every route sets `Access-Control-Allow-Origin` to `*`, so the current CORS policy permits all origins.

### Performance

### Q: Is the application concurrent?

**Answer:**

The Java HTTP server may handle requests concurrently through its default executor, but the code does not define explicit concurrency controls. The in-memory maps are not synchronized.

### Q: Does the project use caching?

**Answer:**

No caching is implemented.

### Q: Does the project use queues?

**Answer:**

No queue is implemented.

### Testing

### Q: Are there automated tests?

**Answer:**

No test files were found, and there is no test dependency in the Maven configuration.

### Q: How would you test the approval flow?

**Answer:**

I would test single approval, dual approval, invalid states, insufficient balance, unknown request IDs, and concurrent balance updates. I would use real domain behavior with temporary in-memory repositories rather than asserting on mocks.

### Deployment

### Q: How is the application started?

**Answer:**

The frontend starts with the React development script. The backend starts by compiling and running the Java `MainApp` class, which selects a port and starts the HTTP server.

### Q: Is there production deployment configuration?

**Answer:**

No deployment configuration is present in the repository.

### System Design

### Q: What would happen under 10× load?

**Answer:**

The current in-memory maps and single-process server would become a bottleneck. The first priorities would be persistent storage, transaction boundaries, authentication, rate limiting, and a multi-instance deployment design.

### Q: How would you support multiple users?

**Answer:**

The current application supports multiple users through the frontend's seeded list, but it does not provide user sessions or backend identity. A production design would use a user identity service and a database.

### Q: How would you prevent double approval?

**Answer:**

The request status and manager-approval flag should be checked inside a transactional approval operation. The approval endpoint should require the correct role and reject a request that is no longer pending.

## 20. Behavioral Question Mapping

| Interview Question | Best Project Story |
|---|---|
| Tell me about a challenging bug | [BUG_NOT_VERIFIED] |
| Tell me about a mistake | [NOT_VERIFIED_FROM_CODE] |
| Tell me about a design decision | The choice to use Java's built-in HTTP server instead of a framework |
| Tell me about a performance issue | The unbounded in-memory maps and date-range iteration could become costly at scale |
| Tell me about a difficult trade-off | In-memory simplicity versus persistence and production reliability |
| How did you validate your work? | [NOT_VERIFIED_FROM_CODE] |
| What would you improve? | Add backend authentication, authorization, persistence, validation, and tests |

## 21. Layman Explanations

### HTTP Server

**Technical explanation:**

A server receives HTTP requests, routes them to handlers, and returns HTTP responses.

**In simple words:**

It is like a receptionist that receives a request, decides which person handles it, and sends the result back.

### Repository

**Technical explanation:**

A repository provides an interface for reading and writing domain data while hiding the storage implementation.

**In simple words:**

It is the layer that says, “Give me the leave records,” without requiring the business logic to know whether the records are in a map, database, or file.

### In-memory Storage

**Technical explanation:**

Data is kept in Java memory rather than in a durable database.

**In simple words:**

The data exists only while the program is running, like a temporary desk rather than a file cabinet.

### State Machine

**Technical explanation:**

A state machine defines the valid lifecycle of an object and the transitions between states.

**In simple words:**

It is a workflow that says exactly when a leave request can move from pending to approved, rejected, or cancelled.

### Dual Approval

**Technical explanation:**

A request can require both manager and HR approval.

**In simple words:**

The manager checks the request first, then HR performs the final review.

### CORS

**Technical explanation:**

CORS controls whether a browser is allowed to send requests from one origin to another.

**In simple words:**

It is a browser rule that decides whether a website may ask another website for data.

### API

**Technical explanation:**

An API defines how software components exchange information over a network.

**In simple words:**

It is a contract describing what information you send and what information you receive.

## 22. Role 2 Interview Preparation — Leave Workflow and Policy Logic

### Role overview

For this role, I own the leave-request lifecycle and the business rules that govern it. The main classes are `LeaveApplicationModule`, `LeaveApprovalModule`, and `LeavePolicyEngine`, with `LeaveRequestDTO` and `LeavePolicyDTO` carrying the data used by those modules.

The important interview point is to distinguish what the current code actually does from what I would improve. Request submission currently assigns an ID and initial manager-review state. Approval logic implements manager and HR stages. The policy engine can check an annual maximum, but it is not wired into the application flow, and most request validation currently lives in the frontend.

### My responsibilities

- Create a leave request with a server-generated request ID and initial workflow state.
- Move requests through manager approval, optional HR approval, and final approval.
- Check leave balances at the approval stages and deduct days after approval.
- Apply the current dual-approval rule for longer requests and certain sick-leave requests.
- Keep request status, approver role, manager approval, comments, and balance changes consistent.
- Identify missing backend validation and explain how I would test and improve the workflow.

### Workflow walkthrough

1. `LeaveApplicationModule.applyLeave` receives a `LeaveRequestDTO`.
2. It generates a UUID, sets `status` to `PENDING_MANAGER`, sets `approverRole` to `MANAGER`, and saves through `ILeaveRecordRepository`.
3. `LeaveApprovalModule.approve` loads the request by ID and fails if it does not exist.
4. For a `PENDING_MANAGER` (or legacy `PENDING`) request, it determines whether a second approver is required.
5. If HR approval is required, the manager stage marks `managerApproved` and moves the request to `PENDING_HR`.
6. Otherwise, the manager stage checks the balance, deducts the requested days, and moves the request to `APPROVED`.
7. For `PENDING_HR`, HR can complete approval only after manager approval. The module checks the balance for non-sick leave, deducts the days, and marks the request `APPROVED`.

```text
New request
    |
    v
PENDING_MANAGER
    |                         |
    | single approval         | dual approval required
    v                         v
APPROVED                 PENDING_HR
                              |
                              | HR approval
                              v
                          APPROVED
```

### Key business rules in the current implementation

- Requests longer than two days require manager approval followed by HR approval.
- Sick leave also requires dual approval when the employee's sick-leave balance is below the requested number of days.
- A short request that does not require dual approval is checked against the employee's balance at manager approval.
- HR approval requires the `managerApproved` flag.
- At HR approval, the code skips the balance sufficiency check for sick leave, then deducts the requested days. This can produce a negative balance; it is current behavior, not a general policy recommendation.
- `LeavePolicyEngine.validate` looks up the employee's policy and compares the requested duration to `annualMaxDaysPerYear`.
- `LeavePolicyEngine` is not currently connected to `LeaveApplicationModule` or initialized by `MainApp`, so its annual maximum check does not protect actual API submissions.

### Core classes and contracts

#### `LeaveApplicationModule`

**Purpose:** Start the request lifecycle.

**What it does:** Assigns the UUID, sets `PENDING_MANAGER` and `MANAGER`, and saves using the repository interface.

**What it does not do:** It does not validate the employee, dates, duration, overlap, balance, leave type, policy, or supporting documentation. Those checks are currently in the frontend and can be bypassed by a direct API caller.

#### `LeaveApprovalModule`

**Purpose:** Apply the manager and HR approval rules and update the request and balance.

**Important design detail:** It uses repository interfaces for leave records and employee balances, so the approval logic is not directly tied to the in-memory map implementation.

**Current limitation:** It does not authenticate or authorize the caller as a manager or HR user. The API accepts a request ID, and the backend does not verify the caller's identity or role.

#### `LeavePolicyEngine`

**Purpose:** Retrieve a policy and check the annual maximum duration.

**Current limitation:** It checks only the annual maximum field, and the current server flow does not call it. `DummyPolicyRepo` returns a default policy with a maximum of 10 days rather than looking up employee-specific policy data.

#### `LeaveRequestDTO` and `LeavePolicyDTO`

`LeaveRequestDTO` carries the employee, dates, duration, leave type, status, approver role, comments, and manager-approval flag. `LeavePolicyDTO` currently exposes an annual maximum. These are simple data-transfer objects rather than objects that enforce their own invariants.

### Likely interview questions and answers

#### Q: What part of the project did you own?

**Answer:**

> I owned the leave workflow and policy logic. I worked with request creation, manager and HR approval transitions, balance checks and deductions, and the policy engine. I also reviewed the boundaries between those modules and the repository interfaces. One important limitation I would address is that the policy engine and most validation are not yet wired into the backend submission path.

#### Q: How does a leave request move through the system?

**Answer:**

> A new request gets a UUID and starts as `PENDING_MANAGER`. When approval is requested, the approval module loads the request and checks its current state. A request that needs only one approval can be approved by the manager after a balance check. A request that needs two approvals moves to `PENDING_HR` after manager sign-off. HR can complete it only if the manager-approved flag is set. Final approval deducts the days and sets the status to `APPROVED`.

#### Q: Why model approval as explicit statuses?

**Answer:**

> Explicit statuses make the workflow state visible and allow the backend to decide which transition is valid. For example, a request in `PENDING_HR` is different from one in `PENDING_MANAGER`, and HR approval requires the manager stage to have completed. I would strengthen this by centralizing allowed transitions and checking the actor's role on every transition.

#### Q: When does the current code require dual approval?

**Answer:**

> It requires dual approval when the request is longer than two days. It also routes sick leave to HR when the employee's sick-leave balance is less than the requested duration. The decision is implemented in `requiresDualApproval`. The exact thresholds and sick-leave behavior are business rules that should be confirmed with stakeholders and covered by tests.

#### Q: What does the policy engine validate?

**Answer:**

> It retrieves a policy for an employee and compares the request's number of days with the policy's annual maximum. It throws `POLICY_NOT_FOUND` when no policy is returned. The current implementation is narrow: it does not validate date ordering, overlapping requests, leave type, or balance, and it is not called by the application module or HTTP setup.

#### Q: Why is frontend validation not enough?

**Answer:**

> The frontend improves usability, but it is not a trusted boundary. A caller can bypass the browser and call the API directly or modify the request payload. The backend should validate required fields, dates, duration, employee identity, overlap, policy, balance, and allowed workflow state before saving or approving.

#### Q: What happens if the request ID does not exist?

**Answer:**

> `LeaveApprovalModule.approve` checks the repository result and throws `REQUEST_NOT_FOUND`. In a production API, I would translate that domain error into a consistent 404 response instead of allowing an unhandled exception to determine the HTTP response.

#### Q: How are leave balances updated?

**Answer:**

> After the relevant balance check, the module calls `updateLeaveBalance` with a negative delta equal to the number of requested days. The current dummy repository stores one number per employee and ignores the leave type, so it does not accurately model separate balances. A production model should key balances by employee and leave type and update them transactionally with the request status.

#### Q: What edge case did you notice in the sick-leave path?

**Answer:**

> Insufficient sick-leave balance triggers dual approval, but the HR stage skips the balance sufficiency check for sick leave and still deducts the days. That can make the balance negative. I would confirm whether HR is intentionally allowed to grant leave beyond the available balance; if so, I would represent the exception explicitly and audit it. Otherwise, I would enforce the balance limit at final approval.

#### Q: What would you improve first?

**Answer:**

> I would move all critical validation to the backend and invoke it before saving a request. Then I would enforce manager and HR authorization, validate legal state transitions, make balance deduction and status change transactional, and add tests for each transition and failure case. I would also make the policy and balance models leave-type specific.

#### Q: How would you prevent invalid approval transitions?

**Answer:**

> I would define the allowed transitions centrally, such as `PENDING_MANAGER` to `PENDING_HR` or `APPROVED`, and `PENDING_HR` to `APPROVED`. Each transition would check both the current status and the authenticated actor's role. Invalid transitions would return a domain error without changing the balance or request.

#### Q: What is the purpose of the repository interfaces?

**Answer:**

> The interfaces let the business modules request operations such as loading a request or updating a balance without knowing how data is stored. That makes it possible to replace the current in-memory implementation with a database-backed repository and to use test doubles when testing the workflow.

### Design improvements I would discuss

1. **Backend validation:** Validate request fields and date ranges before persistence; calculate duration on the server rather than trusting `numberOfDays` from the client.
2. **Policy integration:** Inject a policy service into request creation and approval, and make its rules explicit for each leave type.
3. **Authorization:** Derive the employee and approver identity from a trusted authenticated session or token, not from client-supplied fields.
4. **State transitions:** Use a single transition function that checks the current state, requested action, and actor role.
5. **Atomic approval:** Update the balance and request status in one database transaction; do not deduct a balance if the status update fails.
6. **Typed errors:** Map known failures such as missing requests, insufficient balance, missing policy, and invalid state to consistent API responses.
7. **Type-specific balances:** Store and retrieve balances by both employee ID and leave type.
8. **Auditing:** Record who approved or rejected a request, when it happened, and any decision comments.

### Test cases I would prepare

| Scenario | Expected behavior |
|---|---|
| Submit a valid request | Generates an ID, sets `PENDING_MANAGER`, and saves it |
| Submit a request with invalid dates or duration | Backend rejects it without saving |
| Approve a missing request ID | Returns a not-found domain error |
| Manager approves a short request with enough balance | Deducts balance once and sets `APPROVED` |
| Manager approves a request requiring HR | Marks manager approval and sets `PENDING_HR`; does not deduct the balance yet |
| HR approves before manager approval | Rejects the transition and leaves state and balance unchanged |
| HR approves after manager approval | Applies the agreed balance rule and completes approval |
| Approve an already approved or rejected request | Rejects the invalid transition without a second deduction |
| Employee with insufficient non-sick balance submits or gets approval | Rejects according to the defined business rule |
| Policy lookup returns no policy | Returns a controlled policy error and does not save the request |
| Repository status update fails | Does not leave a balance deduction without a corresponding approved state |

### Short role-specific interview introduction

> My focus was the business workflow behind leave requests. I worked with request initialization, the manager-to-HR approval flow, balance checks, and the policy engine. The workflow uses explicit request states so it can distinguish manager review from HR review and final approval. I also identified important production gaps: policy validation is not wired into request submission, backend validation and authorization are missing, and balance updates are not transactional. I would address those with server-side validation, role-checked transitions, database transactions, and focused workflow tests.

### Demo walkthrough for this role

1. Submit a leave request and point out that the backend generates its ID and starts it in `PENDING_MANAGER`.
2. Approve a short request with sufficient balance and show the final `APPROVED` state.
3. Approve a longer request once and show it move to `PENDING_HR`.
4. Complete the second approval and describe when the balance is deducted.
5. Explain that the policy engine currently checks an annual maximum but is not wired into this flow; do not present it as an active server-side safeguard.
6. If asked about security or persistence, clarify that authentication, authorization, database transactions, and durable storage are outside the current implementation.

### Role 2 summary points

- **Primary ownership:** Request lifecycle, approval state machine, balance and policy rules.
- **Main classes:** `LeaveApplicationModule`, `LeaveApprovalModule`, and `LeavePolicyEngine`.
- **Core concept:** Manager approval can either complete the request or hand it off to HR.
- **Strongest discussion topic:** Explain both the current behavior and the gap between UI validation and trusted backend enforcement.
- **Do not overclaim:** The policy engine is not wired into the API flow; the backend does not authenticate approvers; there are no verified automated workflow tests.

## 23. Final Interview Summary

### One-line project explanation

> LeaveFlow is a React and Java leave-management application that submits, reviews, approves, and tracks leave requests using in-memory repositories and a small REST API.

### 30-second explanation

> LeaveFlow is a leave-management application for employees, managers, and HR. A React frontend lets users sign in, submit leave requests, view history, and use role-specific workflows. The Java backend exposes REST endpoints for applying for leave, approving requests, retrieving balances, viewing history, and checking payroll status. Requests move through manager and HR approval states, and successful approvals update the employee balance. The current implementation uses in-memory repositories and does not include a database, authentication, authorization, or automated tests.

### 60-second explanation

> The project is a small full-stack leave-management system built with React, Java 17, Gson, and Java's built-in HTTP server. The React application contains seeded employee data and role-based navigation for employees, managers, and HR. Employees submit requests with dates, reason, category, and optional supporting documents. The backend creates a unique request ID, starts the request in the manager state, and stores it in an in-memory repository. The approval module can approve a request immediately or move it to HR for a second approval. The payroll adapter calculates whether an employee is on leave and whether travel authorization applies. The implementation is intentionally simple, but the lack of persistence, server-side authentication, role enforcement, backend validation, and automated tests are important limitations. The main architectural improvement would be to replace the in-memory stores with a transactional database and enforce business rules on the backend.

### Strongest technical feature

> The role-aware approval state machine and repository-based separation between business logic and storage provide a clear foundation for a small application.

### Strongest debugging story

> [BUG_NOT_VERIFIED]

### Most important design decision

> Using a lightweight Java HTTP server and in-memory repositories keeps the application easy to run, while the repository interfaces leave room for a future persistent implementation.

### Biggest limitation

> The backend does not authenticate or authorize users, and it does not enforce the frontend's business rules, so the API is not safe for production use.

### Best future improvement

> Add persistent storage, server-side authentication and authorization, backend validation, transaction-safe balance updates, and automated tests.
