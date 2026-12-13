#!/usr/bin/env python3
"""Offline checks for every public MEG intake form.

Use ``--deployment-ready`` only after the real public Turnstile site key has been
inserted; that mode intentionally fails while the safe placeholder is present.
"""

from __future__ import annotations

import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
PAGES = [
    ROOT / "index.html",
    ROOT / "meg" / "index.html",
    ROOT / "en" / "index.html",
    ROOT / "de" / "index.html",
]
deployment_ready = "--deployment-ready" in sys.argv
failures = []
executed = 0


for page in PAGES:
    html = page.read_text(encoding="utf-8")
    if page.parent == ROOT / "meg":
        executed += 1
        # The former second Italian form must only redirect to the protected canonical form.
        if ("<form" in html or 'location.replace(' not in html or
                '<link rel="canonical" href="https://megwebstudio.com/">' not in html or
                'new URL("/",location.origin)' not in html):
            failures.append("Legacy /meg/ alias must use the canonical form")
        else:
            print("PASS meg/index.html canonical alias")
        continue
    checks = {
        "honeypot": 'name="mws_hp_field"' in html and 'name="company_website"' not in html,
        "signed form timer": (
            'name="form_started_at"' in html
            and 'name="form_start_signature"' in html
            and "/start/form-token" in html
            and "formTokenReady" in html
        ),
        "Turnstile widget": 'class="cf-turnstile"' in html and 'data-action="meg_intake"' in html,
        "Turnstile script": "challenges.cloudflare.com/turnstile/v0/api.js" in html,
        "client token gate": 'input[name="cf-turnstile-response"]' in html,
        "origin and language": (
            'name="meg_origin"' in html and 'name="meg_lang"' in html
            and 'src="/meg/percorso.js"' in html
        ),
        "no advertising tracker": all(k not in html for k in (
            "meg_session_attribution", "attributionNames", "session_referrer", "landing_url")),
        "first interaction and reset": (
            "function rinnovaVerifica()" in html and "turnstile.reset" in html
            and "e.isTrusted" in html and '<script src="https://challenges.cloudflare.com' not in html
        ),
        "truthful success copy": "demo is on its way" not in html and "Demo ist auf dem Weg" not in html,
    }
    if deployment_ready:
        checks["real Turnstile site key"] = "__TURNSTILE_SITE_KEY__" not in html
    executed += len(checks)
    for label, ok in checks.items():
        print(("PASS" if ok else "FAIL"), page.relative_to(ROOT), label)
        if not ok:
            failures.append(f"{page.relative_to(ROOT)}: {label}")

print(f"\n{executed - len(failures)} passed, {len(failures)} failed")
raise SystemExit(1 if failures else 0)
