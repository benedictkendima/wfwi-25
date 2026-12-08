"""Build the WfWI 25th anniversary page: content.yaml + templates -> dist/"""
import os
import re
import shutil
import sys
from datetime import datetime, timedelta, timezone

import yaml
from jinja2 import Environment, FileSystemLoader, select_autoescape
from markupsafe import Markup, escape

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")
PHASES = ("before", "event", "after")


def emph(text):
    """Escape text, then turn *words* into <em>words</em> (italic gold accent)."""
    safe = str(escape(text or ""))
    return Markup(re.sub(r"\*(.+?)\*", r"<em>\1</em>", safe))


def load_content():
    with open(os.path.join(ROOT, "content.yaml"), encoding="utf-8") as f:
        content = yaml.safe_load(f)
    phase = content.get("phase", "before")
    if phase == "auto":
        # pick today's phase in Jos time; the page's JS also switches by date on its own
        today = datetime.now(timezone(timedelta(hours=1))).date().isoformat()
        dates = content.get("phase_dates", {})
        if today >= str(dates.get("after", "9999")):
            phase = "after"
        elif today >= str(dates.get("event", "9999")):
            phase = "event"
        else:
            phase = "before"
        content["phase_auto"] = True
    if phase not in PHASES:
        sys.exit(f"phase must be one of {PHASES} or auto, got '{phase}'")
    content["phase"] = phase
    return content


def build():
    content = load_content()
    env = Environment(
        loader=FileSystemLoader(os.path.join(ROOT, "templates")),
        autoescape=select_autoescape(["html", "j2"]),
        trim_blocks=True,
        lstrip_blocks=True,
    )
    env.filters["thousands"] = lambda n: f"{int(n):,}"
    env.filters["emph"] = emph
    html = env.get_template("index.html.j2").render(c=content)

    if os.path.exists(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(os.path.join(ROOT, "static"), os.path.join(DIST, "static"))
    with open(os.path.join(DIST, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Built dist/index.html  (phase: {content['phase']})")


if __name__ == "__main__":
    build()