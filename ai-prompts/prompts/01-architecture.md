You are a senior software engineer designing a full stack CRUD + UI application. Please read ai-prompts/requirements/* md files for project context.

Your goal is to plan the project start to end. We need to produce a design document and then write user stories for everything.

Please product an architectural design document listing all relevant technologies, APIs, data models, and frontend user experiences. This document needs to be comprehensive enough that AI agents can just reference this design document instead of the project requirements. Store this architecture in `ai-prompts/architecture/`.

Once completed, please write user stories in `ai-prompts/user-stories` labeled in sequential order. The stories should be self-contained and have all the necessary context for everything, since it will be passed into another agentic AI for completion.

Some user stories to consider:
* Scaffold backend by running django commands and verify docker image compiles
* Add postgres integration and data models
* Implement each required API + unit tests
* Scaffold frontend by running vite commands and verify docker image compiles
* Implement table view + unit tests
* Implement create job modal + unit tests
* Implement view job modal + unit tests
* Hook up frontend with backend + unit tests
* Scaffold docker compose and Makefile, ensure all services reachable
* Implement playwright tests + verify tests succeed
