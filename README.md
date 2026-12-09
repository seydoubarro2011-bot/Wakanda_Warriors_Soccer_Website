**Wakanda Warriors Soccer Team Website**

**Project Summary**

The Wakanda Warriors Soccer Team Website is a web application designed to provide a central place where players, supporters, and visitors can find information about the Wakanda Warriors soccer team.

The purpose of this project is to make team information easier to access and manage. Information such as player details, upcoming game schedules, and match results can be difficult to find when shared through different communication channels. This website organizes that information in one convenient location.

Visitors can learn about the team, view player profiles, check upcoming games, and review previous match results. The application also includes administrative features that allow authorized administrators to manage player information, schedules, and match results.

I selected this project because I enjoy soccer and wanted to develop a useful application connected to a real team. This project also gives me an opportunity to apply what I am learning in secure web application development.

**Features**

**Public Features**

•	Home page with team information.

•	Player profiles and player search.

•	Upcoming game schedules.

•	Previous match results.

•	Navigation between website sections.

**Administrator Features**

•	Administrator login and logout.

•	Protected administrative API routes.

•	Create, update, and delete player records.

•	Create, update, and delete match records.

•	Manage match scores and results.

•	Server-side input validation.

•	Session-based authentication and authorization.

**Technologies Used**

•	HTML

•	CSS

•	JavaScript

•	Node.js

•	Express.js

•	Express Session

•	bcryptjs

•	dotenv

•	Supertest

•	Docker

•	Git and GitHub

•	GitHub Actions

•	Render

**Installation Requirements**

To run the application locally, you need:

•	Windows 10 or Windows 11, or another compatible operating system.

•	Node.js and npm.

•	A modern web browser such as Google Chrome, Microsoft Edge, or Firefox.

•	Git if you want to clone the repository.

•	A text editor such as Visual Studio Code or Notepad.

**1. Clone the Repository**

git clone https://github.com/seydoubarro2011-bot/Wakanda\_Warriors\_Soccer\_Website.git

**2. Open the Project Folder**

cd Wakanda\_Warriors\_Soccer\_Website

**3. Install Dependencies**

npm install

**4. Configure Environment Variables**

Create a .env file in the project root directory.

Add the following variables using your own secure values:

PORT=3000

NODE\_ENV=development

SESSION\_SECRET=your\_secure\_random\_session\_secret

ADMIN\_USERNAME=your\_admin\_username

ADMIN\_PASSWORD\_HASH=your\_bcrypt\_password\_hash

The administrator password must be stored as a bcrypt hash, not as plain text.

Important: Never commit your .env file or share your real secrets. The .gitignore file excludes sensitive environment configuration.

**5. Start the Application**

npm start

Open the application in your browser:

http://localhost:3000

Running Automated Tests

The project includes automated API tests using Node.js test tools and Supertest.

Run the tests with:

npm test

The tests cover public API functionality, administrator authentication, protected routes, input validation, and player and match management.

The current test suite passed all 10 tests during development.

Docker Instructions

Docker can be used to build and run the application in a container.

**Requirements**

•	Docker Desktop installed and running.

Start the Application with Docker Compose

From the project root directory, run:

docker compose up --build

Open the application at:

http://localhost:3001

To stop the containers, press Ctrl + C.

To stop and remove the containers, run:

docker compose down

The project also includes a Dockerfile and .dockerignore file to support containerization.

Online Deployment

The application is deployed using Render with Docker and connected to the GitHub repository.

**Live Website:**

https://wakanda-warriors-soccer-website.onrender.com

The deployed application uses environment variables configured through the Render dashboard for administrator authentication and session security.

Render's free service may temporarily sleep after inactivity, so the first visit after a period of inactivity may take longer to load.

Security Features

Security was considered throughout the development process.

The application includes:

•	Administrator authentication.

•	Session-based login management.

•	Protected administrator API routes.

•	Password hashing with bcryptjs.

•	Server-side input validation.

•	Environment variables for sensitive configuration.

•	HTTP-only session cookies.

•	Secure cookies in production.

•	Express proxy trust configuration for deployment behind Render's HTTPS proxy.

Unauthenticated requests to protected administrator endpoints are rejected. During live deployment testing, an unauthorized request returned HTTP 401 Unauthorized.

Current Limitations and Future Improvements

The current version stores player and match information in server memory rather than a permanent database. As a result, this information can reset when the server restarts or the application is redeployed.

The application also uses Express's default in-memory session store. This is suitable for the current course demonstration but should be replaced with a persistent session store for a production application.

**Future improvements may include:**

•	Adding a database for permanent player and match records.

•	Implementing persistent session storage.

•	Improving the user interface and mobile responsiveness.

•	Expanding automated security and integration testing.

•	Adding more advanced team management features.

**License**

This project is licensed under the MIT License.

See the LICENSE file for details.

**Author**

Developed by Seydou Barro as part of the CYBR8470 secure web application development project.

