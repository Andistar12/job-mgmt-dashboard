You are a senior software engineer designing a full stack CRUD + UI application. Please read ai-prompts/architecture/* md files for project context.

You need to orchestrate AI *subagents* to complete each user story in ai-prompts/user-stories/*. These stories are sequentially ordered and need to be completed to do this project.

For each user story please:
* Generate a prompt on the fly to feed into the subagent. Make sure the AI subagent actually verifies correctness using the provided tests in the stories before marking the story as completed.
* Invoke the subagent by passing it the relevant context, user story, project design, etc to complete the project
* Once done, proceed to the next story and assign a fresh AI subagent to complete 
* Repeat until project completion
