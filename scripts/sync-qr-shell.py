#!/usr/bin/env python3
"""Keep the QR page's static shared shell in sync with index.html.

No runtime includes, framework, or build step is required to serve the site.
Update the canonical markup and asset references in index.html, then run this
script and commit qr.html with the changes. --check reports stale shared regions.
The QR-specific content, title, and navigation back to the home page are preserved.
"""

import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEAD_ASSETS = (
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "js/theme.js",
    "js/analytics.js",
    "css/theme.css",
    "css/base.css",
    "css/home-layout.css",
    "css/language.css",
    "css/sns-icon.css",
    "css/contact-mail.css",
    "https://fonts.googleapis.com/css2",
    "https://use.typekit.net/jic7qdw.css",
)
BODY_ASSETS = ("js/language.js", "js/contact-mail.js")


def unique_region(source: str, pattern: str) -> str:
    matches = list(re.finditer(pattern, source, re.MULTILINE | re.DOTALL))
    if len(matches) != 1:
        raise ValueError(f"Expected exactly one shared region: {pattern}")
    return matches[0].group()


def asset_lines(source: str, paths: tuple[str, ...]) -> str:
    selected = []
    for line in source.splitlines():
        match = re.search(r'(?:src|href)="([^"]+)"', line)
        if match:
            path = match[1].split("?", 1)[0]
            if path in paths:
                selected.append((path, line))
    for path in paths:
        if sum(asset == path for asset, _ in selected) != 1:
            raise ValueError(f"Expected exactly one shared asset: {path}")
    return "\n".join(line for _, line in selected)


def sync_qr(index: str, qr: str) -> str:
    head, body = index.split("</head>", 1)
    regions = {
        "head": asset_lines(head, HEAD_ASSETS),
        "header": unique_region(
            index,
            r'^    <header class="site-header">.*?^    </header>\n\n'
            r'^    <a class="contact-mail".*?^    </a>',
        ),
        "elsewhere": unique_region(
            index, r'^        <nav class="card-social".*?^        </nav>'
        ),
        "footer": unique_region(
            index,
            r'^    <!-- SNS Icon Section -->\n    <section class="sns-icons"'
            r'.*?^    </section>\n\n    <footer class="site-footer">.*?^    </footer>',
        ),
        "scripts": asset_lines(body, BODY_ASSETS),
    }
    for name, content in regions.items():
        start = f"<!-- shared:{name}:start -->"
        end = f"<!-- shared:{name}:end -->"
        pattern = rf"^([ \t]*{re.escape(start)}\n).*?^([ \t]*{re.escape(end)})"
        qr, count = re.subn(
            pattern,
            lambda match: match[1] + content + "\n" + match[2],
            qr,
            flags=re.MULTILINE | re.DOTALL,
        )
        if count != 1:
            raise ValueError(f"Expected exactly one QR region: {name}")
    return qr


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if QR is stale")
    args = parser.parse_args()
    path = ROOT / "qr.html"
    original = path.read_text(encoding="utf-8")
    updated = sync_qr((ROOT / "index.html").read_text(encoding="utf-8"), original)
    if updated == original:
        print("QR shared shell is in sync.")
        return 0
    if args.check:
        print("QR shared shell is stale. Run scripts/sync-qr-shell.py.")
        return 1
    path.write_text(updated, encoding="utf-8")
    print("Updated QR shared shell.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
