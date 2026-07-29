#!/usr/bin/env python3
"""Servidor local com cleanUrls (como o Vercel): /artefatos → artefatos.html."""
from __future__ import annotations

import argparse
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent


class CleanURLHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path != "/" and not path.endswith("/") and "." not in Path(path).name:
            candidate = ROOT / (path.lstrip("/") + ".html")
            if candidate.is_file():
                self.path = path + ".html"
                if parsed.query:
                    self.path += "?" + parsed.query

        return super().do_GET()

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))


def main():
    parser = argparse.ArgumentParser(description="Hub local com cleanUrls")
    parser.add_argument("--port", "-p", type=int, default=8000)
    parser.add_argument("--host", default="127.0.0.1")
    args = parser.parse_args()

    os.chdir(ROOT)
    httpd = ThreadingHTTPServer((args.host, args.port), CleanURLHandler)
    print(f"Hub em http://{args.host}:{args.port}/  (cleanUrls ativo)")
    print("Ctrl+C para parar")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nparado")
        httpd.server_close()


if __name__ == "__main__":
    main()
