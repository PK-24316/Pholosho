import json
import os
import re
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def get_db_path() -> Path:
    if os.getenv("VERCEL") == "1":
        db_path = Path("/tmp/portfolio.db")
        db_path.parent.mkdir(parents=True, exist_ok=True)
        return db_path
    rel_path = os.getenv("PORTFOLIO_DB", "instance/portfolio.db")
    db_path = Path(rel_path)
    if not db_path.is_absolute():
        db_path = BASE_DIR / db_path
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return db_path


def get_cv_path() -> Path | None:
    candidates = [
        BASE_DIR / "static" / "cv" / "Pholosho_Kwetepane_CV.pdf",
        BASE_DIR / "instance" / "uploads" / "cv.pdf",
    ]
    for path in candidates:
        if path.exists() and path.is_file():
            return path
    return None


def get_avatar_url() -> str | None:
    img_dir = BASE_DIR / "static" / "images"
    for ext in ("jpg", "jpeg", "png", "webp"):
        candidate = img_dir / f"profile.{ext}"
        if candidate.exists() and candidate.is_file():
            return f"/static/images/profile.{ext}"
    return None


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "project"


def serialize_project(row: sqlite3.Row) -> dict:
    keys = row.keys()
    return {
        "id": row["id"],
        "title": row["title"],
        "slug": row["slug"],
        "tagline": row["tagline"],
        "description": row["description"],
        "category": row["category"],
        "tech_stack": json.loads(row["tech_stack"] or "[]"),
        "highlights": json.loads(row["highlights"] or "[]"),
        "live_url": row["live_url"] or "",
        "repo_url": row["repo_url"] or "",
        "thumbnail": row["thumbnail"] if "thumbnail" in keys and row["thumbnail"] else "",
        "accent_color": row["accent_color"] or "#6366f1",
        "featured": bool(row["featured"]),
        "year": row["year"] or "2026",
        "created_at": row["created_at"],
    }


def serialize_message(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "subject": row["subject"],
        "body": row["body"],
        "is_read": bool(row["is_read"]),
        "created_at": row["created_at"],
    }


def serialize_profile(row: sqlite3.Row) -> dict:
    keys = row.keys()
    return {
        "name": row["name"],
        "role": row["role"],
        "headline": row["headline"],
        "bio": row["bio"],
        "location": row["location"],
        "email": row["email"],
        "github_url": row["github_url"],
        "linkedin_url": row["linkedin_url"],
        "instagram_url": row["instagram_url"] if "instagram_url" in keys and row["instagram_url"] else "",
        "business_tag": row["business_tag"] if "business_tag" in keys and row["business_tag"] else "PK-24/06",
        "availability": row["availability"],
        "accent_color": row["accent_color"] if "accent_color" in keys and row["accent_color"] else "violet",
    }


SEED_PROJECTS = [
    {
        "title": "FaithTrack",
        "slug": "faithtrack",
        "tagline": "Full-stack spiritual-life tracker & installable PWA with analytics, targets, and cloud sync.",
        "description": (
            "A personal spiritual-life tracking web application built with Python (Flask) and JavaScript. "
            "Tracks prayer hours, Bible chapters read, giving & finance, ministry fellowships, messages, "
            "and books — complete with monthly targets, yearly analytics graphs, light/dark themes, and PWA support."
        ),
        "category": "Web App",
        "tech_stack": ["Python", "Flask", "JavaScript", "SQLite / PostgreSQL", "Firebase", "PWA"],
        "highlights": [
            "Private per-user accounts with cloud sync and installable PWA download",
            "Tracks prayer, Bible reading, finance, ministry, messages, and books",
            "Monthly targets with progress indicators, yearly graphs, and custom accent themes",
        ],
        "live_url": "https://faith-track.vercel.app",
        "repo_url": "",
        "thumbnail": "/static/images/faithtrack-thumb.svg",
        "accent_color": "#8063a8",
        "featured": 1,
        "year": "2026",
    },
    {
        "title": "Classic Snake Game",
        "slug": "classic-snake-game",
        "tagline": "Retro arcade Snake built from scratch in C++ with real-time input and score tracking.",
        "description": (
            "A classic arcade Snake implementation engineered in C++ with responsive keyboard controls, "
            "dynamic tail growth, boundary and self-collision detection, and live scoring. Downloadable "
            "release package and dedicated repository link coming soon."
        ),
        "category": "Game",
        "tech_stack": ["C++", "OOP", "Game Loop", "STL"],
        "highlights": [
            "Real-time keyboard controls and frame-paced C++17 game loop",
            "3 speed modes, collision detection, and persistent local high scores",
            "Cross-platform macOS/Linux/Windows builds + playable browser web demo",
        ],
        "live_url": "",
        "repo_url": "https://github.com/PK-24316/Classic-Snake-Game",
        "thumbnail": "/static/images/snake-thumb.svg",
        "accent_color": "#b4690e",
        "featured": 1,
        "year": "2025",
    },
    {
        "title": "CodeCampus",
        "slug": "codecampus",
        "tagline": "Under construction — full-stack learning & developer platform.",
        "description": (
            "Currently under active development. CodeCampus is being built as a full-stack Python "
            "and JavaScript platform focused on helping students and developers learn, collaborate, "
            "and ship projects together."
        ),
        "category": "Web App",
        "tech_stack": ["Python", "Flask", "JavaScript", "HTML5", "CSS3"],
        "highlights": [
            "Status: Still under construction",
            "Full-stack Python backend paired with an interactive JavaScript frontend",
            "Live preview and feature rollout coming soon",
        ],
        "live_url": "",
        "repo_url": "",
        "thumbnail": "/static/images/codecampus-thumb.svg",
        "accent_color": "#3f7d58",
        "featured": 1,
        "year": "Under Construction",
    },
]


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                slug TEXT UNIQUE NOT NULL,
                tagline TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                tech_stack TEXT NOT NULL DEFAULT '[]',
                highlights TEXT NOT NULL DEFAULT '[]',
                live_url TEXT DEFAULT '',
                repo_url TEXT DEFAULT '',
                thumbnail TEXT DEFAULT '',
                accent_color TEXT DEFAULT '#6366f1',
                featured INTEGER DEFAULT 0,
                year TEXT DEFAULT '2026',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        project_cols = [
            col["name"] for col in conn.execute("PRAGMA table_info(projects)").fetchall()
        ]
        if "thumbnail" not in project_cols:
            conn.execute("ALTER TABLE projects ADD COLUMN thumbnail TEXT DEFAULT ''")

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                subject TEXT NOT NULL,
                body TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                headline TEXT NOT NULL,
                bio TEXT NOT NULL,
                location TEXT NOT NULL,
                email TEXT NOT NULL,
                github_url TEXT NOT NULL,
                linkedin_url TEXT NOT NULL,
                instagram_url TEXT NOT NULL DEFAULT '',
                business_tag TEXT NOT NULL DEFAULT 'PK-24/06',
                availability TEXT NOT NULL,
                accent_color TEXT NOT NULL DEFAULT 'violet'
            )
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS games (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                tagline TEXT NOT NULL,
                description TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'C++',
                platform TEXT NOT NULL DEFAULT 'Desktop / CLI',
                status TEXT NOT NULL DEFAULT 'Package Coming Soon',
                package_url TEXT DEFAULT '',
                repo_url TEXT DEFAULT '',
                accent_color TEXT DEFAULT '#b4690e',
                year TEXT DEFAULT '2026',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # Safe migration for existing databases
        profile_cols = [
            col["name"] for col in conn.execute("PRAGMA table_info(profile)").fetchall()
        ]
        if "accent_color" not in profile_cols:
            conn.execute(
                "ALTER TABLE profile ADD COLUMN accent_color TEXT NOT NULL DEFAULT 'violet'"
            )
        if "instagram_url" not in profile_cols:
            conn.execute(
                "ALTER TABLE profile ADD COLUMN instagram_url TEXT NOT NULL DEFAULT ''"
            )
        if "business_tag" not in profile_cols:
            conn.execute(
                "ALTER TABLE profile ADD COLUMN business_tag TEXT NOT NULL DEFAULT 'PK-24/06'"
            )

        # Seed default profile if missing
        existing_profile = conn.execute("SELECT id FROM profile WHERE id = 1").fetchone()
        if not existing_profile:
            conn.execute(
                """
                INSERT INTO profile (
                    id, name, role, headline, bio, location, email,
                    github_url, linkedin_url, instagram_url, availability
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    1,
                    "Pholosho Kwetepane",
                    "Full-Stack Python & JavaScript Developer",
                    "I build practical, full-stack web applications with Python backends and interactive JavaScript interfaces.",
                    (
                        "I'm Pholosho Kwetepane, a full-stack developer working with Python (Flask, APIs, SQL) "
                        "and modern JavaScript. I enjoy turning ideas into clean, reliable web apps — from "
                        "FaithTrack to upcoming builds like CodeCampus."
                    ),
                    "South Africa",
                    "pholosho.k24@icloud.com",
                    "https://github.com/pk-24316",
                    "https://linkedin.com/in/Pholosho",
                    "https://instagram.com/thepk.dude",
                    "Open to new opportunities",
                ),
            )

        # Seed or sync built-in projects so updated repo/live URLs always take effect
        project_count = conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0]
        if project_count == 0:
            for item in SEED_PROJECTS:
                conn.execute(
                    """
                    INSERT INTO projects (
                        title, slug, tagline, description, category,
                        tech_stack, highlights, live_url, repo_url,
                        thumbnail, accent_color, featured, year
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["title"],
                        item["slug"],
                        item["tagline"],
                        item["description"],
                        item["category"],
                        json.dumps(item["tech_stack"]),
                        json.dumps(item["highlights"]),
                        item["live_url"],
                        item["repo_url"],
                        item.get("thumbnail", ""),
                        item["accent_color"],
                        item["featured"],
                        item["year"],
                    ),
                )
        else:
            for item in SEED_PROJECTS:
                conn.execute(
                    """
                    UPDATE projects
                    SET live_url = ?, repo_url = ?, thumbnail = ?, highlights = ?
                    WHERE slug = ?
                    """,
                    (
                        item["live_url"],
                        item["repo_url"],
                        item.get("thumbnail", ""),
                        json.dumps(item["highlights"]),
                        item["slug"],
                    ),
                )

        # Seed one sample message so the admin inbox is immediately testable
        msg_count = conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0]
        if msg_count == 0:
            conn.execute(
                """
                INSERT INTO messages (name, email, subject, body, is_read)
                VALUES (?, ?, ?, ?, 0)
                """,
                (
                    "Jordan Taylor",
                    "jordan@studio.dev",
                    "Welcome to your Portfolio Inbox",
                    (
                        "This is a sample message stored in SQLite. Any submission from your "
                        "portfolio contact form will appear right here in your Admin Dashboard."
                    ),
                ),
            )

        conn.commit()
