# LinkForge

LinkForge is a full-stack JavaScript project with a React frontend and an Express.js backend. React renders the user interface in the browser. Express runs on Node.js and handles HTTP requests from the frontend.

## Local development

This is a proposed setup. The workspace currently contains only this README. The commands below assume each app has its own `package.json` with a `dev` script.

### Suggested project structure

```text
LinkForge/
├── client/          # React frontend
│   ├── src/
│   └── package.json
├── server/          # Express API
│   ├── src/
│   └── package.json
└── README.md
```

### Prerequisites

Install a supported [Node.js LTS release](https://nodejs.org/) with npm. Check that both commands are available.

```sh
node --version
npm --version
```

### Start the apps

Once both apps are in place, open two terminals in the project root.

**1. Start the Express API** in the first terminal.

```sh
cd server
npm install
npm run dev
```

**2. Start the React frontend** in the second terminal.

```sh
cd client
npm install
npm run dev
```

Open the local URL printed by the frontend development server. Keep both terminals running while you work. Press `Ctrl+C` in each terminal to stop the apps.

### Connect the frontend to the API

Configure the frontend's API base URL or development proxy to point to the address where Express is listening. For example, if Express listens on port `3000`, the local API origin is `http://localhost:3000`.

To check the connection, open the browser's Network panel and trigger an action that calls the API. Verify that the request reaches the expected route and returns the expected response.
