# Job Management Dashboard

Simple job management dashboard full stack application, vibe coded using generative AI

## AI Development Process

* Started by reading requirements and manually noted any high level architectural changes/additions needed (see below)
* Had AI produce a low level design document and produce user stories for implementation
* Had AI orchestrate other AI subagents to complete user stories, including implementation and testing
* Manually bug bashed and reported bugs to AI in real time to fix

Notes on AI usage:
* I used Claude Code and a local AI model (qwen3.5:9b) through Ollama to avoid LLM rate limits/etc
  * Spent maybe 6-7 hours on this project. Would have taken half as long with an enterprise cloud LLM, I sometimes waited minutes for a response
  * Ran locally on RTX4070 TI Super and 128k context window, had to frequently restart sessions to keep context window small and in GPU VRAM
* This model initially struggled to invoke subagents. I had to be explicit in having it do so to delegate work to subagents
* I first had AI generate everything, and then I manually went through the codebase to find issues while bug bashing
  * Backend code is easy to test and thus easy for agentic AI to correctly write. Only backend bug I found was unconfigured CORS headers
  * Frontend & e2e tests needed significant handholding, AI does not handle visuals or React state very smartly. 
  * Notable UI issue was LLM generating older code for Bootstrap instead of following newer standards which are not backwards compatible

## Architecural Notes

My full thoughts are in `ai-prompts/requirements/technical_requirements.md` and are summarized below

* System is a full stack CRUD API + UI, I tried to keep codebase simple but reasonably scalable
* I kept everything in Docker containers to keep it portable; nothing should be running locally
* I heavily leaned into AI usage, specifically by requiring testing and maintaining a monolithic repo to allow AI agents to run tests themselves and verify code correctness
* As given, the `GET` jobs API call requires N+1 database calls. This is because we need the job status of each job but don't store it in the same table, so we'd need to query each job to get its status. I modified the data model to store the latest status stype of each job with the job itself. This reduces `GET` to 1 call but `PATCH` to 2 calls (one to modify the job and one to add a new job status, in same transaction) which I find acceptable on a write API
* `GET` also needs pagination to be scalable and renderable in the frontend
* There wasn't as much guidance on the UI, I picked a modern single page react tech stack (Vite + React Bootstrap for UI elements)
  * All stretch goals should be completed, including history & details view, filtering/sorting, and thorough unit testing

## Quickstart

* `make build` to build everything
* `make up` to bring services up. UI is available on localhost:3000
* `make test` runs backend, frontend, E2E tests

## Project Structure

```
job-mgmt-dashboard/
├── backend/              # Django application
│   ├── jobs/             # App code
│   ├── django_project/   # Django project
│   └── manage.py
├── frontend/             # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── tests/e2e/        # Playwright E2E tests
├── ai-prompts/           # AI prompts and architecture
│   ├── architecture/
│   ├── prompts/
│   ├── requirements/
│   └── user-stories/
├── docker-compose.yml
├── Makefile
└── README.md
```