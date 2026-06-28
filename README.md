<<<<<<< HEAD
# Nexus Contacts

Nexus Contacts is a full-stack contact management application that combines a Flask backend with a React + Vite frontend. It lets you create, edit, delete, search, and visually explore contacts through a relationship-based network view.

## What this project does

- Manage a personal or professional contact database
- Add and update contact details such as name, email, phone, company, role, tags, and notes
- Search and filter contacts quickly
- View contacts in a modern grid layout or a network-style relationship map
- Persist data locally using SQLite

## Tech stack

Frontend
- React 19
- Vite
- Lucide React
- CSS-based glassmorphism UI

Backend
- Flask
- Flask-SQLAlchemy
- Flask-CORS
- SQLite

## Project structure

- [backend/main.py](../backend/main.py) - Flask routes for CRUD operations
- [backend/models.py](../backend/models.py) - Contact database model
- [backend/config.py](../backend/config.py) - Flask app and database configuration
- [frontend/src/App.jsx](../frontend/src/App.jsx) - Main UI and interaction logic
- [frontend/package.json](../frontend/package.json) - Frontend dependencies and scripts

## Prerequisites

- Python 3.9 or newer
- Node.js 18 or newer
- npm

## Backend setup

1. Open a terminal and navigate to the backend folder.
2. Create and activate a virtual environment:
   - Windows:
     - `python -m venv .venv`
     - `.venv\Scripts\activate`
   - macOS/Linux:
     - `python3 -m venv .venv`
     - `source .venv/bin/activate`
3. Install Python dependencies:
   - `pip install flask flask-sqlalchemy flask-cors`
4. Start the backend server:
   - `python main.py`

The backend will run on `http://127.0.0.1:5000`.

## Frontend setup

1. Open a second terminal and navigate to the frontend folder.
2. Install dependencies:
   - `npm install`
3. Start the development server:
   - `npm run dev`

The frontend will be available at the Vite local URL shown in the terminal.

## API endpoints

The backend exposes these routes:

- `GET /contacts` - Fetch all contacts
- `POST /create_contact` - Create a new contact
- `PATCH /update_contact/<id>` - Update an existing contact
- `DELETE /delete_contact/<id>` - Delete a contact

## Notes

- The app uses a local SQLite database file named `mydatabase.db`.
- The frontend expects the API to be running at `http://127.0.0.1:5000`.
- If you want to build the frontend for production, run `npm run build`.

## Future improvements

Possible enhancements include:
- Authentication and user accounts
- Export/import of contacts
- Better network graph analytics
- Deployment to a cloud hosting platform
=======
Nexus Contacts
Nexus Contacts is a full-stack contact management application that combines a Flask backend with a React + Vite frontend. It lets you create, edit, delete, search, and visually explore contacts through a relationship-based network view.

What this project does
Manage a personal or professional contact database
Add and update contact details such as name, email, phone, company, role, tags, and notes
Search and filter contacts quickly
View contacts in a modern grid layout or a network-style relationship map
Persist data locally using SQLite
Tech stack
Frontend

React 19
Vite
Lucide React
CSS-based glassmorphism UI
Backend

Flask
Flask-SQLAlchemy
Flask-CORS
SQLite
Project structure
backend/main.py - Flask routes for CRUD operations
backend/models.py - Contact database model
backend/config.py - Flask app and database configuration
frontend/src/App.jsx - Main UI and interaction logic
frontend/package.json - Frontend dependencies and scripts
Prerequisites
Python 3.9 or newer
Node.js 18 or newer
npm
Backend setup
Open a terminal and navigate to the backend folder.
Create and activate a virtual environment:
Windows:
python -m venv .venv
.venv\Scripts\activate
macOS/Linux:
python3 -m venv .venv
source .venv/bin/activate
Install Python dependencies:
pip install flask flask-sqlalchemy flask-cors
Start the backend server:
python main.py
The backend will run on http://127.0.0.1:5000.

Frontend setup
Open a second terminal and navigate to the frontend folder.
Install dependencies:
npm install
Start the development server:
npm run dev
The frontend will be available at the Vite local URL shown in the terminal.

API endpoints
The backend exposes these routes:

GET /contacts - Fetch all contacts
POST /create_contact - Create a new contact
PATCH /update_contact/<id> - Update an existing contact
DELETE /delete_contact/<id> - Delete a contact
Notes
The app uses a local SQLite database file named mydatabase.db.
The frontend expects the API to be running at http://127.0.0.1:5000.
If you want to build the frontend for production, run npm run build.
Future improvements
Possible enhancements include:

Authentication and user accounts
Export/import of contacts
Better network graph analytics
Deployment to a cloud hosting platform
>>>>>>> d08f0e2ff5b9ec877486c6dc78892c42abdf708d
