#!/usr/bin/env python3
"""Prepare a RESTORED copy of Ma-Collection for a new self-controlled media host.

Replaces both exact Ma-Art origins and their quoted hostname allowlist entries,
preserving all path suffixes and file
bytes apart from that origin. Requires an explicit --apply; the original Git
working tree is protected. Does not transfer images or publish anything.
"""
from __future__ import annotations
import argparse
from pathlib import Path
from urllib.parse import urlsplit
import os
import re
import sys

OLD = "https://ma-art.mailpromahe.workers.dev"
STATIC = "https://ma-art-images-static.mailpromahe.workers.dev"
ORIGINS = (OLD, STATIC)
HOSTS = tuple(urlsplit(origin).hostname for origin in ORIGINS)
# Match complete origins, not lookalike domains, userinfo, or path fragments.
ORIGIN_PATTERN = re.compile(
    rb"(?:" + b"|".join(re.escape(origin.encode()) for origin in ORIGINS)
    + rb")(?=$|[/\s\"'`?#<>,;)\]}])"
)
HOST_PATTERN = re.compile(
    rb"(?P<quote>['\"])(?:" + b"|".join(re.escape(host.encode()) for host in HOSTS)
    + rb")(?P=quote)"
)
RUNTIME_SCRIPTS = {"scripts/ma-art-url.mjs"}
ALLOWED_SUFFIXES = {".html", ".css", ".js", ".mjs", ".json"}
SKIP_DIRS = {"docs", "tests", "scripts", ".github", ".git", "node_modules", ".venv", "__pycache__"}


def new_origin(raw):
    u = urlsplit(raw)
    host = (u.hostname or "").lower()
    if (u.scheme != "https" or not host or u.username or u.password or
        u.path not in ("", "/") or u.query or u.fragment or
        host == "kaptain.stream" or host.endswith(".kaptain.stream") or
        host == "imkaptain.github.io"):
        raise ValueError("Destination requise : origine HTTPS indépendante, sans chemin ni identifiants")
    return "https://" + u.netloc.lower()


def rewrite_media_origins(content, replacement):
    """Preserve exact paths and update both the URLs and quoted host allowlists."""
    target = replacement.encode()
    host = urlsplit(replacement).hostname.encode()
    rewritten, urls = ORIGIN_PATTERN.subn(lambda _match: target, content)
    rewritten, hosts = HOST_PATTERN.subn(
        lambda match: match.group("quote") + host + match.group("quote"), rewritten
    )
    return rewritten, urls + hosts


def changes(root, replacement):
    root = root.resolve()
    if not (root / "index.html").is_file() or not (root / "collections" / "database.js").is_file():
        raise ValueError("Dossier Ma-Collection restauré invalide")
    found = []
    for p in root.rglob("*"):
        if not p.is_file() or p.is_symlink():
            continue
        rel = p.relative_to(root)
        if p.suffix.lower() not in ALLOWED_SUFFIXES:
            continue
        if any(part in SKIP_DIRS for part in rel.parts) and rel.as_posix() not in RUNTIME_SCRIPTS:
            continue
        _, occurrences = rewrite_media_origins(p.read_bytes(), replacement)
        if occurrences:
            found.append((p, occurrences))
    if not found:
        raise ValueError("Aucune URL Ma-Art à modifier : copie déjà migrée ou incomplète")
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", required=True, type=Path, help="Dossier restauré, jamais le dépôt de production")
    parser.add_argument("--new-origin", required=True, help="Exemple : https://images.exemple.fr")
    parser.add_argument("--apply", action="store_true", help="Appliquer à la copie; sans ce drapeau, audit en lecture seule")
    args = parser.parse_args()
    root = args.root.resolve()
    origin = new_origin(args.new_origin)
    if (root / ".git").exists() and args.apply:
        raise ValueError("Refus de modifier le dépôt Git de production : utiliser une copie restaurée")
    edits = changes(root, origin)
    total = sum(count for _, count in edits)
    print(f"MA_ART_REHOST_PLAN files={len(edits)} url_references={total} new_origin={origin}")
    if args.apply:
        for p, _ in edits:
            content, _ = rewrite_media_origins(p.read_bytes(), origin)
            tmp = p.with_name(p.name + ".rehost-tmp")
            tmp.write_bytes(content)
            os.replace(tmp, p)
        print("MA_ART_REHOST_OK : les chemins des visuels ont été conservés. Tester le nouvel hébergeur avant publication.")
    else:
        print("MODE LECTURE SEULE : ajouter --apply pour modifier exclusivement la copie restaurée.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit("ERREUR REHOST : " + str(error))
