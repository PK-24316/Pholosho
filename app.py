import json
import os
import re
import smtplib
import ssl
import time
import urllib.error
import urllib.request
from email.message import EmailMessage

try:
    import certifi
except ImportError:
    certifi = None

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, render_template, request, send_file

from db import (
    get_avatar_url,
    get_connection,
    get_cv_path,
    init_db,
    serialize_profile,
    serialize_project,
)


def _ssl_context() -> ssl.SSLContext:
    if certifi is not None:
        return ssl.create_default_context(cafile=certifi.where())
    for ca_bundle in ("/etc/ssl/cert.pem", "/etc/ssl/certs/ca-certificates.crt"):
        if os.path.exists(ca_bundle):
            return ssl.create_default_context(cafile=ca_bundle)
    return ssl.create_default_context()

load_dotenv()

app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "change-this-in-production")

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# Simple 10-minute in-memory cache for GitHub API
_github_cache: dict = {"timestamp": 0.0, "data": None}
GITHUB_CACHE_TTL = 600

# Lightweight per-IP rate limiter for contact form (max 5 requests / 10 min)
_contact_hits: dict[str, list[float]] = {}
CONTACT_RATE_WINDOW = 600
CONTACT_RATE_MAX = 5

init_db()


@app.after_request
def add_security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


def _client_ip() -> str:
    forwarded = (request.headers.get("X-Forwarded-For") or "").split(",")[0].strip()
    return forwarded or request.remote_addr or "unknown"


def _is_rate_limited(ip: str) -> bool:
    now = time.time()
    recent = [t for t in _contact_hits.get(ip, []) if (now - t) < CONTACT_RATE_WINDOW]
    if len(recent) >= CONTACT_RATE_MAX:
        _contact_hits[ip] = recent
        return True
    recent.append(now)
    _contact_hits[ip] = recent
    return False


def _send_contact_email(name: str, email: str, subject: str, body: str) -> tuple[bool, str]:
    """Forward contact submission via Resend API or SMTP if configured."""
    to_email = (os.getenv("CONTACT_TO_EMAIL") or "pholosho.k24@icloud.com").strip()
    resend_key = (os.getenv("RESEND_API_KEY") or "").strip()

    # Option A: Resend HTTPS API (recommended for Vercel)
    if resend_key:
        from_email = (os.getenv("CONTACT_FROM_EMAIL") or "Portfolio <onboarding@resend.dev>").strip()
        payload = json.dumps(
            {
                "from": from_email,
                "to": [to_email],
                "reply_to": email,
                "subject": f"[Portfolio · PK-24/06] {subject}",
                "text": (
                    f"New message from your portfolio:\n\n"
                    f"Name: {name}\n"
                    f"Email: {email}\n"
                    f"Subject: {subject}\n\n"
                    f"{body}\n"
                ),
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=payload,
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "User-Agent": "PK-Portfolio/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8, context=_ssl_context()) as resp:
                if 200 <= resp.status < 300:
                    return True, "resend"
        except Exception:
            return False, "resend_failed"

    # Option B: SMTP (iCloud / Gmail / custom SMTP)
    smtp_host = (os.getenv("SMTP_HOST") or "").strip()
    smtp_user = (os.getenv("SMTP_USER") or "").strip()
    smtp_pass = (os.getenv("SMTP_PASS") or "").strip()
    if smtp_host and smtp_user and smtp_pass:
        smtp_port = int(os.getenv("SMTP_PORT") or "587")
        msg = EmailMessage()
        msg["Subject"] = f"[Portfolio · PK-24/06] {subject}"
        msg["From"] = smtp_user
        msg["To"] = to_email
        msg["Reply-To"] = email
        msg.set_content(
            f"New message from your portfolio:\n\n"
            f"Name: {name}\n"
            f"Email: {email}\n"
            f"Subject: {subject}\n\n"
            f"{body}\n"
        )
        try:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=8) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)
            return True, "smtp"
        except Exception:
            return False, "smtp_failed"

    return False, "not_configured"


def _fetch_github_json(url: str):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "PK-24-06-Portfolio",
    }
    token = (os.getenv("GITHUB_TOKEN") or "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=8, context=_ssl_context()) as resp:
        return json.loads(resp.read().decode("utf-8"))


# ---------------------------------------------------------------------------
# Page & File Routes
# ---------------------------------------------------------------------------


@app.route("/")
def index():
    with get_connection() as conn:
        profile_row = conn.execute("SELECT * FROM profile WHERE id = 1").fetchone()
    profile = serialize_profile(profile_row)
    cv_path = get_cv_path()
    return render_template(
        "index.html",
        profile=profile,
        has_cv=cv_path is not None,
        avatar_url=get_avatar_url(),
    )


@app.route("/cv/download")
def download_cv():
    cv_path = get_cv_path()
    if cv_path is None:
        return jsonify({"error": "CV is not available yet."}), 404
    return send_file(
        cv_path,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="Pholosho_Kwetepane_CV.pdf",
    )


@app.route("/cv/preview")
def preview_cv():
    cv_path = get_cv_path()
    if cv_path is None:
        return jsonify({"error": "CV is not available yet."}), 404
    return send_file(
        cv_path,
        mimetype="application/pdf",
        as_attachment=False,
        download_name="Pholosho_Kwetepane_CV.pdf",
    )


@app.route("/robots.txt")
def robots_txt():
    base = request.url_root.rstrip("/")
    body = f"User-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n"
    return Response(body, mimetype="text/plain")


@app.route("/sitemap.xml")
def sitemap_xml():
    base = request.url_root.rstrip("/")
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"  <url><loc>{base}/</loc><priority>1.0</priority></url>\n"
        "</urlset>\n"
    )
    return Response(xml, mimetype="application/xml")


@app.errorhandler(404)
def page_not_found(_err):
    if request.path.startswith("/api/"):
        return jsonify({"error": "Endpoint not found."}), 404
    with get_connection() as conn:
        profile_row = conn.execute("SELECT * FROM profile WHERE id = 1").fetchone()
    profile = serialize_profile(profile_row)
    return render_template("404.html", profile=profile), 404


# ---------------------------------------------------------------------------
# Public JSON API Routes
# ---------------------------------------------------------------------------


@app.route("/api/profile", methods=["GET"])
def api_get_profile():
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM profile WHERE id = 1").fetchone()
    return jsonify(serialize_profile(row))


@app.route("/api/projects", methods=["GET"])
def api_list_projects():
    category = (request.args.get("category") or "").strip()
    search = (request.args.get("search") or "").strip().lower()
    featured_only = request.args.get("featured") == "1"

    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT * FROM projects
            ORDER BY featured DESC,
                     CASE WHEN lower(year) LIKE '%construction%' THEN 1 ELSE 0 END ASC,
                     year DESC,
                     id DESC
            """
        ).fetchall()

    all_projects = [serialize_project(r) for r in rows]
    categories = sorted({p["category"] for p in all_projects})

    filtered = all_projects
    if category and category.lower() != "all":
        filtered = [p for p in filtered if p["category"].lower() == category.lower()]
    if featured_only:
        filtered = [p for p in filtered if p["featured"]]
    if search:
        filtered = [
            p
            for p in filtered
            if search in p["title"].lower()
            or search in p["tagline"].lower()
            or search in p["description"].lower()
            or any(search in t.lower() for t in p["tech_stack"])
        ]

    resp = jsonify(
        {
            "projects": filtered,
            "categories": categories,
            "total": len(all_projects),
        }
    )
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.route("/api/projects/<int:project_id>", methods=["GET"])
def api_get_project(project_id: int):
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM projects WHERE id = ?", (project_id,)
        ).fetchone()
    if not row:
        return jsonify({"error": "Project not found."}), 404
    return jsonify(serialize_project(row))


@app.route("/api/github", methods=["GET"])
def api_github_activity():
    now = time.time()
    if _github_cache["data"] and (now - _github_cache["timestamp"]) < GITHUB_CACHE_TTL:
        return jsonify(_github_cache["data"])

    username = (os.getenv("GITHUB_USERNAME") or "pk-24316").strip()
    try:
        user = _fetch_github_json(f"https://api.github.com/users/{username}")
        repos_raw = _fetch_github_json(
            f"https://api.github.com/users/{username}/repos?sort=updated&per_page=10"
        )
        lang_counts: dict[str, int] = {}
        repos = []
        source_repos = [r for r in repos_raw if not r.get("fork")] or repos_raw
        for r in source_repos:
            lang = r.get("language")
            if lang:
                lang_counts[lang] = lang_counts.get(lang, 0) + 1
            repos.append(
                {
                    "name": r.get("name"),
                    "description": r.get("description") or "No description yet.",
                    "language": lang or "Code",
                    "stars": r.get("stargazers_count", 0),
                    "url": r.get("html_url"),
                    "updated_at": (r.get("updated_at") or "")[:10],
                }
            )

        top_languages = [
            k for k, _ in sorted(lang_counts.items(), key=lambda item: item[1], reverse=True)
        ][:5]

        payload = {
            "live": True,
            "username": username,
            "profile_url": user.get("html_url") or f"https://github.com/{username}",
            "public_repos": user.get("public_repos", len(repos)),
            "followers": user.get("followers", 0),
            "top_languages": top_languages or ["Python", "JavaScript", "C++"],
            "repos": repos[:4],
        }
        _github_cache["timestamp"] = now
        _github_cache["data"] = payload
        return jsonify(payload)
    except Exception:
        return jsonify(
            {
                "live": False,
                "username": username,
                "profile_url": f"https://github.com/{username}",
                "public_repos": 0,
                "followers": 0,
                "top_languages": ["Python", "JavaScript", "C++"],
                "repos": [],
            }
        )


@app.route("/api/contact", methods=["POST"])
def api_submit_contact():
    data = request.get_json(silent=True) or {}

    # Silent honeypot trap for bots
    if (data.get("website") or "").strip():
        return (
            jsonify(
                {
                    "id": 0,
                    "emailed": False,
                    "channel": "honeypot",
                    "message": "Thanks for reaching out! Your message has been received.",
                }
            ),
            201,
        )

    if _is_rate_limited(_client_ip()):
        return (
            jsonify(
                {
                    "error": "Too many messages sent recently. Please wait a few minutes and try again."
                }
            ),
            429,
        )

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "").strip()
    body = (data.get("body") or "").strip()

    errors = {}
    if len(name) < 2:
        errors["name"] = "Please enter your name (at least 2 characters)."
    if not EMAIL_REGEX.match(email):
        errors["email"] = "Please enter a valid email address."
    if len(subject) < 3:
        errors["subject"] = "Please add a short subject (at least 3 characters)."
    if len(body) < 10:
        errors["body"] = "Please write a message of at least 10 characters."

    if errors:
        return jsonify({"error": "Validation failed.", "fields": errors}), 400

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO messages (name, email, subject, body, is_read)
            VALUES (?, ?, ?, ?, 0)
            """,
            (name, email, subject, body),
        )
        conn.commit()
        new_id = cursor.lastrowid

    emailed, channel = _send_contact_email(name, email, subject, body)
    msg = (
        "Thanks for reaching out! Your message was sent directly to Pholosho."
        if emailed
        else "Thanks for reaching out! Your message has been received."
    )

    return (
        jsonify(
            {
                "id": new_id,
                "emailed": emailed,
                "channel": channel,
                "message": msg,
            }
        ),
        201,
    )


if __name__ == "__main__":
    app.run(debug=True, port=5050)
