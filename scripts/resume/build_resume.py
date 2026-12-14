"""
Builds public/resume.pdf from the content below.

    pip install reportlab==5.1.3 pymupdf
    python scripts/resume/build_resume.py

Keep the wording in step with src/data/portfolio.ts. Statistics that change over time
(merged pull requests, repositories) are read from src/data/github-snapshot.json, so
rerun this after `npm run sync:github` if you want the resume to match the site.
"""
from __future__ import annotations

import json
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import HRFlowable, KeepTogether, ListFlowable, ListItem, Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "resume.pdf"
SNAPSHOT = json.loads((ROOT / "src" / "data" / "github-snapshot.json").read_text(encoding="utf-8"))

ACCENT = HexColor("#1d4ed8")
MUTED = HexColor("#444444")

merged = SNAPSHOT["mergedPullRequests"]
repo_counts: dict[str, int] = {}
for pr in merged:
    repo_counts[pr["repository"]] = repo_counts.get(pr["repository"], 0) + 1
REPO_NAMES = {"Agent-Field/agentfield": "AgentField", "Tracer-Cloud/opensre": "OpenSRE", "Agent-Field/CodeAF": "CodeAF"}


def link(url: str, text: str) -> str:
    return f'<link href="{url}" color="#1d4ed8"><u>{text}</u></link>'


NAME = "VIGNESH GOPIKRISHNAN"
HEADLINE = "Full-Stack Engineer · AI Infrastructure &amp; Developer Tools"
CONTACT = " | ".join(
    [
        link("mailto:vigneshgopikrishnan.7@gmail.com", "vigneshgopikrishnan.7@gmail.com"),
        "+91-9901691802",
        "Bangalore, India",
        link("https://www.vignxsh.dev", "vignxsh.dev"),
        link("https://github.com/7vignesh", "GitHub"),
        link("https://www.linkedin.com/in/vigneshgopikrishnan", "LinkedIn"),
    ]
)

SUMMARY = (
    "Full-stack engineer (MCA, RVITM Bangalore) working primarily with TypeScript, Node.js, React and Python. "
    "I build developer tools and AI infrastructure that help coding agents understand codebases, retain context "
    "and execute tasks reliably, and I maintain Fossel, an open-source MCP memory server published on npm. "
    "I own software from architecture through testing, release and maintenance."
)

SKILLS = [
    ("Languages", "TypeScript, JavaScript, Python, SQL, C/C++"),
    ("Frontend", "React, Next.js, Tailwind CSS, Vite, Zustand"),
    ("Backend &amp; APIs", "Node.js, Express.js, Fastify, Hono, Bun, REST APIs, WebSockets, Server-Sent Events"),
    ("Databases", "PostgreSQL, SQLite (FTS5), MongoDB, MySQL, Redis, PgBouncer"),
    (
        "AI &amp; dev tools",
        "Model Context Protocol, agent orchestration, persistent agent memory, context retrieval, semantic search, "
        "codebase analysis, CLI development, agent lifecycle hooks, LLM integration",
    ),
    ("Testing &amp; infrastructure", "Vitest, Playwright, unit, integration, end-to-end and regression testing, benchmarking; AWS, Vercel, Docker, GitHub Actions, Git, Turborepo, npm publishing"),
]

oss_line = ", ".join(
    f"{REPO_NAMES.get(repo, repo.split('/')[1])} ({count})"
    for repo, count in sorted(repo_counts.items(), key=lambda kv: (-kv[1], kv[0]))
)

EXPERIENCE = [
    {
        "title": "Independent Software Developer &amp; Open-Source Contributor",
        "org": "Remote",
        "dates": "Jan 2025 – Present",
        "bullets": [
            "Build and maintain open-source developer tools for persistent agent memory (Fossel), codebase analysis "
            "(Skannr) and deterministic workflow execution (Loop Engine).",
            f"{len(merged)} merged pull requests to {len(repo_counts)} repositories I do not own: {oss_line}. Includes SSRF "
            "protection for approval callbacks, an AI rate limiter with backoff and circuit breaker in the Go SDK, "
            "cron-driven scheduled deliveries, and regression tests.",
            "Maintain automated testing, cross-platform CI, npm releases with provenance, documentation and "
            "reproducible retrieval benchmarks.",
        ],
    },
    {
        "title": "Backend Engineer Intern",
        "org": "Mantarlee Social Innovations Federation, Bangalore",
        "dates": "Oct 2024 – Nov 2024",
        "bullets": [
            "Engineered backend services using Node.js, Express.js and MySQL; achieved a 15% improvement in server "
            "response time for the company's prototype application.",
            "Architected and optimised the MySQL database schema, resulting in a 20% increase in data retrieval efficiency.",
            "Developed and refined RESTful API endpoints and collaborated with a 3-member team to deliver API-to-frontend "
            "integration with full data consistency.",
        ],
    },
]

PROJECTS = [
    {
        "title": "Fossel – Local-First Memory Infrastructure for AI Coding Agents",
        "links": [
            link("https://github.com/7vignesh/fossel", "GitHub"),
            link("https://www.npmjs.com/package/fossel", "npm"),
            link("https://www.fossel.app/", "fossel.app"),
        ],
        "stack": "TypeScript, Node.js, SQLite FTS5, MCP",
        "bullets": [
            "Open-source MCP server (npm, v2.3.2) that gives coding agents persistent, repository-scoped memory in local "
            "SQLite; 5 core tools by default, 17 in total; works with Claude Code, Codex CLI, Cursor and Pi.",
            "Hybrid retrieval: three-tier FTS5 search fused with entity matches and an optional vector leg via weighted "
            "reciprocal rank fusion; duplicate merging, contradiction flags, git-aware staleness and consolidation.",
            "93.9% hit@5 and 0.864 MRR on a 33-query benchmark; 0.76 ms median search over 1,000 memories on one laptop. "
            "697 automated tests; CI on Ubuntu, Windows and macOS; tokenless npm publishing with provenance.",
        ],
    },
    {
        "title": "Skannr – Codebase Understanding Engine for AI Agents",
        "links": [
            link("https://github.com/7vignesh/skannr", "GitHub"),
            link("https://www.npmjs.com/package/skannr", "npm"),
            link("https://skannr-ten.vercel.app/", "Live"),
        ],
        "stack": "TypeScript, ts-morph, tree-sitter, MCP",
        "bullets": [
            "CLI and MCP server that answers questions about a repository with ranked file skeletons and exact symbol "
            "line ranges (TypeScript, JavaScript, Python, Go, Rust, Java), ranked by lexical, structural and "
            "dependency-graph signals.",
            "Returned skeletons averaged 87.7% fewer approximate tokens than the whole module across 6 benchmark queries "
            "on NestJS, TypeORM and tRPC (range 72–97%); cut cold ranking from 24–227 s to 0.4–7.4 s with identical results.",
        ],
    },
    {
        "title": "Loop Engine – Deterministic Execution Engine for AI Coding Agents",
        "links": [link("https://github.com/7vignesh/loop-engine", "GitHub")],
        "stack": "TypeScript, Bun, SQLite, MCP",
        "bullets": [
            "Workflow engine that keeps a dependency-ordered milestone plan in SQLite, runs typecheck, test and lint gates "
            "as real subprocesses, and refuses to mark work done without passing evidence. No LLM calls.",
            "14-tool MCP server, resume across sessions and crashes, git evidence per checkpoint; 230 automated tests.",
        ],
    },
]

EDUCATION = [
    ("Master of Computer Applications (MCA)", "RV Institute of Technology and Management, Bangalore", "2024 – 2026 · CGPA 8.6"),
    ("Bachelor of Computer Applications (BCA)", "St Joseph's University, Bangalore", "2021 – 2024 · CGPA 7.8"),
]

CERTIFICATIONS = [
    "AWS Certified Cloud Practitioner",
    "Full Stack Web Development Bootcamp, Udemy (20+ projects built)",
    "Dynamics and Interactive Website Using React, SJU",
    "Problem Solving (Basics), HackerRank",
]

# ---------------------------------------------------------------- layout

base = ParagraphStyle("base", fontName="Helvetica", fontSize=8.9, leading=10.6)
styles = {
    "name": ParagraphStyle("name", parent=base, fontName="Helvetica-Bold", fontSize=17, leading=19, alignment=TA_CENTER),
    "headline": ParagraphStyle("headline", parent=base, fontSize=10.5, leading=13, alignment=TA_CENTER, textColor=MUTED),
    "contact": ParagraphStyle("contact", parent=base, fontSize=8.8, alignment=TA_CENTER),
    "h": ParagraphStyle("h", parent=base, fontName="Helvetica-Bold", fontSize=10, leading=12, textColor=ACCENT, spaceBefore=4),
    "item": ParagraphStyle("item", parent=base, fontName="Helvetica-Bold", spaceBefore=2),
    "meta": ParagraphStyle("meta", parent=base, fontSize=8.6, textColor=MUTED),
    "body": base,
    "bullet": ParagraphStyle("bullet", parent=base, leftIndent=0),
}


def section(title: str) -> list:
    return [
        Paragraph(title.upper(), styles["h"]),
        HRFlowable(width="100%", thickness=0.6, color=ACCENT, spaceBefore=1, spaceAfter=2),
    ]


def bullets(items: list[str]) -> ListFlowable:
    return ListFlowable(
        [ListItem(Paragraph(t, styles["bullet"]), leftIndent=10, value="•") for t in items],
        bulletType="bullet",
        bulletFontSize=8,
        leftIndent=10,
        spaceBefore=1,
    )


def build() -> None:
    story: list = [
        Paragraph(NAME, styles["name"]),
        Paragraph(HEADLINE, styles["headline"]),
        Spacer(1, 2),
        Paragraph(CONTACT, styles["contact"]),
    ]

    story += section("Professional summary")
    story.append(Paragraph(SUMMARY, styles["body"]))

    story += section("Technical skills")
    for label, value in SKILLS:
        story.append(Paragraph(f"<b>{label}:</b> {value}", styles["body"]))

    story += section("Experience")
    for job in EXPERIENCE:
        story.append(
            KeepTogether(
                [
                    Paragraph(f"{job['title']} <font color='#444444'>| {job['org']}</font>", styles["item"]),
                    Paragraph(job["dates"], styles["meta"]),
                    bullets(job["bullets"]),
                ]
            )
        )

    story += section("Projects")
    for p in PROJECTS:
        story.append(
            KeepTogether(
                [
                    Paragraph(p["title"], styles["item"]),
                    Paragraph(f"{' · '.join(p['links'])} <font color='#444444'>| {p['stack']}</font>", styles["meta"]),
                    bullets(p["bullets"]),
                ]
            )
        )

    story += section("Education")
    for degree, school, meta in EDUCATION:
        story.append(Paragraph(f"<b>{degree}</b> | {school} <font color='#444444'>| {meta}</font>", styles["body"]))

    story += section("Certifications")
    story.append(Paragraph(" · ".join(CERTIFICATIONS), styles["body"]))

    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=LETTER,
        leftMargin=0.6 * inch,
        rightMargin=0.6 * inch,
        topMargin=0.45 * inch,
        bottomMargin=0.45 * inch,
        title="Vignesh Gopikrishnan - Resume",
        author="Vignesh Gopikrishnan",
        subject="Full-Stack Engineer, AI Infrastructure and Developer Tools",
        creator="scripts/resume/build_resume.py",
    )
    doc.build(story)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    build()
