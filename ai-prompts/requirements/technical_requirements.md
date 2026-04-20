This file contains my architectural notes/outline on what is required for this project based on the given requirements.

---

# Job Management Dashboard

* Project asks for full stack application, looks like CRUD app + frontend ui
* To develop quickly and minimize context window for AI, I choose to use a monolithic repo with this structure
  * `backend/`: all backend code
  * `frontend/`: all frontend code
  * `database/`: database storage
  * `testing/`: end to end testing code
  * `ai-prompts/`: context and prompts for AI
  * Project level resources will sit at top level, such as `docker-compose.yml` and `Makefile`
* Backend asks for django + postgres Python stack, very standard tech stack
  * For production usage, we should front django with a WSGI like gunicorn, network restrict database, and add AuthN/AuthZ. Will keep this out of scope
  * Instead, I'll just have python stack in a docker container with django dev server, and postgres in a separate docker container
  * Cross-service communication will be on http localhost using default ports for each service (e.g. postgres uses 5432 by default). Endpoints should be passed in as env vars in docker-compose.yml
* Database models and needed endpoints are given, HOWEVER I see a problem with the `GET /api/jobs` endpoint logic
  * This endpoint requires returning current status of each job, but this is not stored in the `Job` data model
  * Without data model changes, to get current status of each job, we would actually have to fetch all entries of `JobStatus`, then grab the most recent one for each job
  * This would happen on every GET, which is not scalable
  * Instead, I propose this change: let's add a `current_status` field to the `Job` model recording the most recent `JobStatus` status type 
  * So on `GET /api/jobs` we simply do a get on the `Job` model table, just one query
  * And on `PATCH /api/job/<id>` we will need to do a transction on two tables: create new `JobStatus`, and update `Job` with new status
  * This incurs more latency on the PATCH while significantly reducing execution time of the GET call, which I find acceptable
  * Note that we need to paginate the GET call for performance reasons
  * To address the stretch goals, let's have the GET call accept search filter and sorting parameters, and we will query postgres accordingly
  * To address the stretch goals, let's also introduce a `GET /api/job/<id>` endpoint that returns all the details of a single job, including status history
* Frontend just asks for React + TypeScript stack, not much guidance on UI design
  * For production usage, my preference is to create a single page react app, compilable into static assets, then vended via content delivery network (no frontend server per se). Will keep CDN out of scope
  * Requirements suggest create react app or vite. Since the former is deprecated, let's use a vite stack
  * I personally like Bootstrap design framework, let's use that with react for components
  * Let's just have a one-page app with a huge table showing all the jobs. This table needs to be paginated and list all the metadata tails from the `Job` data model via the `GET ` call
  * On write actions (update status, delete job, create job) let's refresh the table
  * There should be a create job button somewhere that brings up a modal to create a new job
  * API calls will just call http localhost again, and we'll just set CORS headers to `*` for development for now
  * To address stretch goals, let's make each job clickable. This will bring up a separate modal showing the full details of the job.
* Testing considerations:
  * To address the stretch goals, please add comprehensive unit testing on every core line of code.
  * The project requirements asks for one end-to-end test using playwright. To make testing automated using AI, I would like self-contained tests
  * So we need tests to create a job, find the job in the table, update the job, find the updated job in the table, click on the job for more details, and then finally delete the job and verify
  * Let's also have playwright run in its own docker container to simplify installation

## Design Guidelines

* Everything will be vibe coded using AI to hasten development
* To expedite this, all testing needs to be left shifted as much as possible. AI agents should be able to run tests and verify themselves the code works
* To simpify installation and portability, everything needs to run in a docker container
* "Keep it simple stupid" this is just a CRUD app + UI

## Development Guidelines

Please structure the backend following Django standard project structure. 

Please structure the frontend as follows:
* `components/` - contains individual components like create job modal or job table. 
* `pages/` - contains page layout
* `utils/` - contains any helper functions
* `tests/` - contains all unit tests
* `App.tsx` can sit at top level

APIs and frontend user inputs should contain relevant validation checks.

Please follow any guidelines given in the functional requirements.

Please follow best practices for relevant technologies (for example React, Django, Playwright)

## User Story Guidelines

* All stories should contain or reference all relevant context necessary to complete the task, whether it be md files or project directories
* All user stories must be testable/verifiable somehow, preferably using unit or E2E tests (test driven development). Tests must successfully complete for the user story to be complete.