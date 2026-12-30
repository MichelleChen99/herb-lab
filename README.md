# Herb Lab

Herb Lab is a full-stack website where you can look up Chinese herbs, explore Traditional Chinese Medicine (TCM) constitution types, and save herbs to folders.

You can select areas on an interactive body map and check the symptoms you experience. The results show which constitution types match your symptoms most closely. Each profile suggests herbs you can explore and save for later.

### 🌐 Live Demo: [https://tcmherblab.com](https://tcmherblab.com/)

![Herb Lab Cover](./public/images/cover.png)

## Features

| Feature                   | What you can do                                                                                                                    | What you see                                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Herb search               | Search by Chinese, English, or Latin name, or filter herbs by nature and taste.                                                    | Browse matching herb cards and open a card for details.                     |
| TCM constitution explorer | Select body regions on the map and check symptoms. A symptom can match several constitution types.                                 | Compare match counts and open a profile to explore related foods and herbs. |
| My Lab                    | Browse read-only demo folders while signed out. Sign in with the shared demo account to save herbs and organize them into folders. | View the full collection or browse by folder or time period.                |

## Tech Stack

- Frontend: React (Vite), Tailwind CSS, Motion for React
- Backend: Node.js, Express, Mongoose, MongoDB
- Deployment: Netlify + Render (custom domain: tcmherblab.com)

## API Design

### Herb:

| Method | Endpoint         | Description                   |
| ------ | ---------------- | ----------------------------- |
| GET    | `/api/herbs`     | List all herbs                |
| GET    | `/api/herbs/:id` | Get an herb by its MongoDB ID |

### User:

| Method | Endpoint            | Description                    |
| ------ | ------------------- | ------------------------------ |
| POST   | `/api/users/login`  | Sign in and set the JWT cookie |
| GET    | `/api/users/me`     | Get the current user's profile |
| POST   | `/api/users/logout` | Clear the JWT cookie           |

### My Lab:

| Method | Endpoint                                                  | Description                                           |
| ------ | --------------------------------------------------------- | ----------------------------------------------------- |
| GET    | `/api/my-lab/demo/folders`                                | View demo folders and their saved herbs               |
| GET    | `/api/my-lab/folders`                                     | List public system folders and the user's own folders |
| GET    | `/api/my-lab/folders/:id`                                 | Get a folder and its saved herbs                      |
| POST   | `/api/my-lab/folders`                                     | Create a folder for the current account               |
| PATCH  | `/api/my-lab/folders/:id`                                 | Rename a folder                                       |
| DELETE | `/api/my-lab/folders/:id`                                 | Delete a folder                                       |
| POST   | `/api/my-lab/folders/add-item`                            | Save an herb to the user's temporary folder           |
| PATCH  | `/api/my-lab/folders/:id/remove-item`                     | Remove an herb from a folder                          |
| PATCH  | `/api/my-lab/folders/:fromFolderId/move-item/:toFolderId` | Move an herb between folders                          |
