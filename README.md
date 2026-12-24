
# API Contract Guardian

## 🚀 Live Application

**Try the application:** https://api-contract-guardian-jhxi.onrender.com

**API Documentation:** https://api-contract-guardian-jhxi.onrender.com/docs

### API Schema Drift & Breaking-Change Detection Platform

API Contract Guardian is a Python-based application that compares different versions of API schemas, identifies breaking and non-breaking changes, validates API responses, and maintains comparison history.

## Features

- Compare two API schema versions.
- Detect removed and added fields.
- Identify data type changes.
- Detect newly required fields.
- Classify breaking and non-breaking changes.
- Upload JSON schema files for comparison.
- Validate API response data against JSON schemas.
- Maintain API comparison history.
- View comparison statistics through an interactive dashboard.
- Search, sort, and filter comparison history.
- Download comparison reports in JSON and PDF formats.
- Light Mode and Dark Mode support.
- Responsive dashboard for desktop and mobile.

## Technologies Used

- Python 3.11
- FastAPI
- SQLite
- SQLAlchemy
- Pydantic
- JSON Schema
- HTML
- CSS
- JavaScript
- Pytest
- Git

## Project Structure

API_Contract_Guardian/
- app/
  - schemas/
  - services/
  - static/
  - main.py
  - compare.py
  - database.py
  - models.py
  - test_comparator.py
- requirements.txt
- .gitignore
- README.md

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd API_Contract_Guardian
```

### 3. Create a virtual environment

```bash
python -m venv .venv
```

### 4. Activate the virtual environment

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the application

```bash
python -m uvicorn app.main:app --reload
```

### 7. Open the application

Dashboard:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

## Running Tests

Run the following command:

```bash
python -m pytest app/test_comparator.py -v
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /compare | Compare two API schemas |
| POST | /upload-schemas | Upload and compare JSON schemas |
| GET | /history | Retrieve comparison history |
| GET | /history/{history_id} | Retrieve individual comparison |
| POST | /validate-response | Validate API response data |
| POST | /validate-uploaded-schema | Validate uploaded schema and response |
| GET | /dashboard-data | Retrieve dashboard statistics |

## Dashboard

The dashboard provides comparison statistics, compatibility percentages, recent history, search, sorting, pagination, and downloadable reports.

## Testing Status

The schema comparator currently has 9 automated tests, all of which passed during development.

## Author

MCA Graduate | Python & Software Development

## Application Screenshots

### Dashboard - Light Mode
![Dashboard Light Mode](screenshots/dashboard-light.png)

### Dashboard - Dark Mode
![Dashboard Dark Mode](screenshots/dashboard-dark.png)

### API Comparison Details
![Comparison Details](screenshots/comparison-details.png)