# Pholosho Kwetepane (PK-24/06) — Personal Portfolio

A full-stack personal portfolio built with **Python (Flask)**, **SQLite**, and **JavaScript (ES6+)** using FaithTrack's light/dark & secondary accent color system.

## Features

- **Interactive Project Showcase**: Dynamically fetched from `/api/projects` with category filtering, keyword/tech search, featured toggle, and a detail modal.
- **Games Section**: Dedicated `#games` showcase backed by `/api/games` with slots for downloadable packages and GitHub repositories.
- **CV Download**: Drop your PDF at `static/cv/Pholosho_Kwetepane_CV.pdf` and visitors can download it via `/cv/download`.
- **Working Contact Form**: Validated client- and server-side, saving messages to SQLite via `POST /api/contact`.
- **FaithTrack Theme & Secondary Accents**: Light/Dark toggle plus 5 secondary color swatches (Violet, Blue, Sage, Amber, Rose).

## Run Locally

```bash
cd /Users/user/Projects/portfolio
source .venv/bin/activate
python app.py
```

Open `http://127.0.0.1:5050`.

## Adding Your CV PDF

Place your CV file at:
```text
static/cv/Pholosho_Kwetepane_CV.pdf
```
The **Download CV ↓** buttons will immediately serve it as a downloadable PDF.
