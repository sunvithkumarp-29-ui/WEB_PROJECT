# Project Report Guide — use the Sai University template

Use the supplied 14-page Sai University report template. This guide maps the actual starter project to its chapters. Replace all square-bracket fields and add your own details and screenshots.

## Cover page
Project title: Campus Lost and Found Portal
Student name: [Your name]
Roll number: [Your roll number]
Section: [Your section]
Faculty name: [Faculty name]
Institution: Sai University, School of Computing and Data Science
Academic session: 2026–2027

## Abstract (150–250 words)
Write a summary of the campus lost-and-found problem, the portal's purpose, implemented functions, technologies and verified outcome. Only describe features that you have tested.

## Chapter 1 — Introduction
Explain the problem of students losing items and the difficulty of connecting found objects with owners. Describe the web portal and its scope.

## Chapter 2 — Objectives and Scope
Objectives can include online reporting, item search/filtering, account access, claim submission, dashboard views, and date sorting. Intended users: students and administrator.

## Chapter 3 — Hardware and Software Requirements
Record the actual computer, OS, RAM, browser, VS Code, Node.js version, MongoDB deployment and Postman version used.

## Chapter 4 — Technologies Used
Frontend: HTML5, CSS3, JavaScript ES6+.
Backend: Node.js and Express.js.
Database: MongoDB with Mongoose.
Security: bcryptjs password hashing and JSON Web Tokens.
Testing: Postman.
Version control: Git/GitHub.
Mention only technologies you actually used.

## Chapter 5 — System Design and Architecture
Architecture: Browser UI → Express REST API → Mongoose → MongoDB.
Workflow: register/login → token → create/search item → submit claim → owner reviews claim.
Database collections: Users, Items, Claims. Add your own labelled architecture diagram, workflow diagram and ER diagram. Relationships: one user can create many items; one user can submit many claims; each claim refers to one item.

## Chapter 6 — Implementation
Explain the HTML forms and responsive CSS, frontend Fetch API calls, Express routes, JWT middleware, Mongoose models, CRUD functions and date sorting. Refer to actual files in the source code.

## Chapter 7 — Screenshots and Results
Insert your own screenshots of home page, filtered listings, registration/login, item report, dashboard, admin statistics and deployed application. Add figure numbers and captions. Do not use sample/mock screenshots as evidence of your own run.

## Chapter 8 — Testing
Use the Postman collection. Record at least eight tests, with actual response, expected response and status. Include successful requests, invalid input, item retrieval/update, claim submission and unauthorized access. Attach genuine Postman screenshots.

## Chapter 9 — Conclusion and Future Scope
Summarise what you actually completed. Possible future work: image upload service, email notifications, campus map, pagination and richer admin controls. Mention any limitations honestly.

## Chapter 10 — References
List official documentation you consulted, for example:
- Node.js: https://nodejs.org/
- Express: https://expressjs.com/
- MongoDB: https://www.mongodb.com/docs/
- Mongoose: https://mongoosejs.com/docs/
- MDN Web Docs: https://developer.mozilla.org/
- Postman: https://learning.postman.com/

## AI-use disclosure
Follow your instructor's policy. If AI assistance was used, accurately disclose which parts were assisted and what you personally reviewed, changed, tested and understood.

## Final checks
- Replace all placeholders.
- Add your actual architecture, workflow and database diagrams.
- Add actual screenshots.
- Fill the test table only after running the tests.
- Add the real GitHub repository and deployed application URLs.
- Export the completed report to PDF in the required Sai University format.
