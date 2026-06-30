# Mashup News Map

Mashup News Map is a full-stack Flask web application that lets users search for US cities or ZIP codes, view nearby places on an interactive Google Map, and read location-based news articles.

This project was inspired by CS50's older Mashup problem, but rebuilt from scratch with a modern structure because the original starter code is no longer available.

---

## Features

- Search for US cities, states, or ZIP codes
- Display matching places from a SQLite database
- Show nearby locations as interactive Google Maps markers
- Click markers to view selected place details
- Fetch location-based news articles using Google News RSS
- Use Flask API routes to return JSON data
- Responsive layout with a sidebar and full map view

---

## Tech Stack

- Python
- Flask
- SQLite
- HTML
- CSS
- JavaScript
- Google Maps JavaScript API
- Google News RSS
- GeoNames postal-code data

---

## Screenshots

Add screenshots here after pushing the project.

```markdown
![Mashup News Map Screenshot](screenshots/mashup-home.png)
```

---

## Project Structure

```text
mashup/
├── app.py
├── import_places.py
├── requirements.txt
├── README.md
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── styles.css
    └── js/
        └── app.js
```

The following files are used locally and should not be committed:

```text
.env
.venv/
mashup.db
US.txt
US.zip
```

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
```

Replace `YOUR_USERNAME` and `YOUR_REPOSITORY_NAME` with your GitHub details.

---

### 2. Create a virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

---

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

### 4. Add environment variables

Create a `.env` file in the project root:

```env
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

A Google Maps JavaScript API key is required for the map to load.

---

### 5. Download GeoNames US postal-code data

Windows PowerShell:

```powershell
Invoke-WebRequest -Uri "https://download.geonames.org/export/zip/US.zip" -OutFile "US.zip"
Expand-Archive -Path "US.zip" -DestinationPath "." -Force
```

This should create a file called:

```text
US.txt
```

---

### 6. Import location data

```bash
python import_places.py
```

Expected output:

```text
Imported 40000+ places into mashup.db
```

The exact number may vary depending on the GeoNames dataset version.

---

### 7. Run the application

```bash
python app.py
```

Open the app in your browser:

```text
http://127.0.0.1:5000
```

---

## API Routes

### Search places

```http
GET /api/search?q=Boston
```

Returns matching locations from the SQLite database.

Example response:

```json
[
  {
    "id": 1,
    "postal_code": "02108",
    "place_name": "Boston",
    "admin_name1": "Massachusetts",
    "admin_code1": "MA",
    "latitude": 42.3584,
    "longitude": -71.0598
  }
]
```

---

### Get places inside map bounds

```http
GET /api/places?north=42.45&south=42.25&east=-70.95&west=-71.25
```

Returns places within the visible Google Map area.

---

### Get articles for a location

```http
GET /api/articles?place=Boston&state=Massachusetts
```

Returns news articles related to the selected location.

Example response:

```json
[
  {
    "title": "Example news headline",
    "link": "https://example.com/article"
  }
]
```

---

## How It Works

The application uses SQLite to store US postal-code and location data from GeoNames. Flask exposes API routes for searching places, retrieving places inside the current map bounds, and fetching articles for a selected location.

On the frontend, JavaScript sends requests to the Flask API, updates the Google Map, renders markers, and displays selected place details and news articles in the sidebar.

Basic flow:

```text
User search
   ↓
JavaScript fetch request
   ↓
Flask API route
   ↓
SQLite query or Google News RSS lookup
   ↓
JSON response
   ↓
Frontend updates map, markers, and article list
```

---

## Portfolio Description

Mashup News Map is a full-stack Flask application that combines SQLite location data, Google Maps, and Google News RSS. Users can search for US cities or ZIP codes, view nearby places on an interactive map, and read local news articles for selected locations. The project demonstrates backend API development, database querying, frontend JavaScript, third-party API integration, and asynchronous JSON communication.

---

## Resume Bullet

Built a full-stack Flask web app that integrates SQLite, Google Maps, and Google News RSS to provide location-based search, interactive map markers, and local news article discovery through JSON API routes.

---

## Notes

This project requires a valid Google Maps JavaScript API key.

The `.env`, virtual environment, database file, and downloaded GeoNames data are excluded from GitHub for security and repository-size reasons.

---

## License

This project is for learning and portfolio purposes.