# AGENT INSTRUCTIONS — ITUE301 PRACTICAL EXAMINATION

## 1. General Instructions
- Read the complete question paper before starting implementation.
- Understand all five tasks and their requirements before writing code.
- Plan the project folder structure before implementation.
- Attempt all five tasks. Never leave any task blank.
- Prioritize functional implementation and partial marks over incomplete perfection.
- Follow the exact requirements mentioned in the question paper.

## 2. Mandatory Technology Stack
Use only the following technologies:

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Fetch API or Axios for API communication.

### Backend
- Node.js
- Express.js
- REST APIs.

### Database
- MongoDB
- Mongoose ODM.

Do not use any alternative database such as MySQL, PostgreSQL, Firebase, or SQLite.

## 3. Project Architecture
- Maintain a clean separation between frontend and backend.
- Use reusable React components.
- Keep API routes, controllers, models, and middleware organized.
- Use Mongoose schemas and models for database operations.
- Follow REST API conventions.
- Write modular, readable, and maintainable code.
- Avoid unnecessary dependencies and overengineering.


Modify this structure when required by the actual question paper.

## 4. Environment Variables and Security
- Store configuration and sensitive credentials in a `.env` file.
- Use the following environment variables:
  - `MONGO_URI`
  - `JWT_SECRET`
  - `PORT`
- Never hardcode credentials, database URLs, or JWT secrets.
- Include `.env.example` with placeholder values.
- Never commit the actual `.env` file.
- Ensure `.env` is included in `.gitignore`.
- Hash passwords securely using bcrypt when authentication is required.
- Never expose secrets in frontend code.

## 5. Backend Requirements
- The backend must start using `node server.js` or `npm start`.
- Use Express.js for server implementation.
- Connect MongoDB using Mongoose.
- Implement proper request validation and error handling.
- Use appropriate HTTP status codes.
- Organize APIs into routes and controllers wherever practical.
- Implement JWT authentication when required by the question.
- Test all API endpoints before considering a task complete.

## 6. Frontend Requirements
- Use React functional components and hooks.
- Use reusable components wherever appropriate.
- Maintain a clean and understandable UI.
- Implement form validation where required.
- Connect frontend components to backend APIs.
- Handle loading states, errors, and successful responses.
- Ensure all required buttons and forms work correctly.
- Avoid unnecessary animations and complex styling that consumes implementation time.

## 7. Examination-Specific Rules
- All five tasks must have an implementation, even if some implementations are partial.
- Do not skip requirements from the question paper.
- Prioritize core functionality before UI enhancements.
- Do not invent additional requirements.
- Do not remove existing working functionality when implementing another task.
- Do not copy code from another student's repository or implementation.
- AI-generated code is permitted, but every implementation must be understandable and explainable during the viva.
- Prefer simple implementations that can be explained confidently.

## 8. GitHub Requirements
- Repository visibility must be PUBLIC.
- Repository name must follow this exact format:

  `itue301-exam-[roll-number]-[batch]`

  Example: `itue301-exam-24it045-A`

- Commit all required source code and documentation.
- Never commit `.env`, credentials, or sensitive information.
- Verify that the final repository is accessible publicly.
- Record the final commit SHA for submission.

## 9. README.md Requirements
The README must contain:

1. Project name and overview.
2. Technologies used.
3. Project folder structure.
4. Prerequisites and installation instructions.
5. Frontend setup and run instructions.
6. Backend setup and run instructions.
7. MongoDB configuration and connection steps.
8. Environment variable configuration.
9. API endpoints and their purpose.
10. Measurement tables and analysis required in Tasks 2, 3, and 5.
11. Any additional information explicitly requested in the question paper.

## 10. Testing and Verification
Before finishing:

- Verify that all five tasks have been attempted.
- Verify that the React frontend runs successfully.
- Verify that the Express backend starts successfully.
- Verify that MongoDB connects successfully.
- Test all required API endpoints.
- Check frontend-backend integration.
- Check for console errors and backend exceptions.
- Verify that no secrets are committed.
- Verify that README instructions work on a fresh setup.

## 11. Final Submission Checklist
The final submission must contain:

- [ ] Public GitHub repository.
- [ ] Correct repository naming convention.
- [ ] All five tasks implemented.
- [ ] `.env.example` committed.
- [ ] Actual `.env` excluded from Git.
- [ ] Complete `README.md`.
- [ ] Measurement tables and analysis included.
- [ ] Final commit SHA recorded.
- [ ] PDF report generated using the exact filename specified in the question set.
- [ ] GitHub repository URL and final commit SHA ready.
- [ ] PDF report ready.
- [ ] Both submitted through the faculty-provided Google Form before the deadline.

## 12. Instructions to the AI Coding Agent
When working on this project:

1. First inspect the complete question paper and existing project files.
2. Identify all five tasks and map each requirement to its implementation.
3. Create a task-wise implementation plan.
4. Set up the folder structure.
5. Implement each task systematically.
6. Verify functionality after implementing each task.
7. Update README.md with the required measurements and analysis.
8. Do not claim that a feature works unless it has been tested.
9. Do not silently omit any requirement.
10. At the end, provide a concise task-wise summary explaining:
    - What was implemented.
    - Which files were created or modified.
    - How to run the project.
    - How to test each task.
    - Any incomplete requirements or known issues.
    - Important concepts and implementation details that the student should understand for the viva.

**MOST IMPORTANT RULE: Build a working, simple, exam-compliant implementation of all five tasks. Correctness, explainability, and completion take priority over unnecessary complexity or visual polish.**