"""Loopback-only play-credit service. Run python server.py, no dependencies."""

import argparse, json, mimetypes, secrets, sqlite3
from lib.accounts import Problem, SCHEMA, digest, password, request, require
from contextlib import closing
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent

class Handler(BaseHTTPRequestHandler):
    def send(self, status, content, mime, cookie=None):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header(
            "Content-Security-Policy",
            "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
        )
        self.send_header("Referrer-Policy", "no-referrer")
        if cookie is not None:
            self.send_header(
                "Set-Cookie",
                f"rp={cookie}; Path=/api; HttpOnly; SameSite=Strict; Max-Age={43200 if cookie else 0}",
            )
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def valid(self):
        return self.headers.get("Host") in (
            "127.0.0.1:" + str(self.server.server_port),
            "localhost:" + str(self.server.server_port),
        )

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/":
            path = "/index.html"
        file = (ROOT / path[1:]).resolve()
        if (
            not self.valid()
            or ROOT not in file.parents
            or not file.is_file()
            or not (
                path
                in (
                    "/index.html",
                    "/app.js",
                    "/app.css",
                    "/sw.js",
                    "/manifest.webmanifest",
                    "/icon-192.png",
                    "/icon-512.png",
                )
                or ROOT / "games" in file.parents
            )
        ):
            return self.send_error(404)
        self.send(
            200,
            file.read_bytes(),
            mimetypes.guess_type(file.name)[0] or "application/octet-stream",
        )

    def do_POST(self):
        cookie = None
        try:
            require(
                self.valid()
                and self.headers.get("Origin") == "http://" + self.headers["Host"],
                "Invalid origin",
                403,
            )
            require(
                self.path.startswith("/api/")
                and self.headers.get_content_type() == "application/json"
            )
            size = int(self.headers.get("Content-Length", "0"))
            require(0 < size <= 8192)
            body = json.loads(self.rfile.read(size))
            require(type(body) is dict)
            session = SimpleCookie(self.headers.get("Cookie", "")).get("rp")
            with closing(sqlite3.connect(self.server.db, timeout=10)) as db, db:
                db.row_factory = sqlite3.Row
                db.execute("BEGIN IMMEDIATE")
                result = request(
                    db, self.path[5:], body, session.value if session else ""
                )
            cookie = result.pop("_cookie", None)
            status = 200
        except Problem as err:
            result, status = {"error": str(err)}, err.status
        except (ValueError, UnicodeError, RecursionError):
            result, status = {"error": "Invalid input"}, 400
        except sqlite3.Error:
            result, status = {"error": "Database unavailable"}, 503
        self.send(status, json.dumps(result).encode(), "application/json", cookie)


def make_server(port, dbpath):
    with closing(sqlite3.connect(dbpath)) as db:
        db.executescript(SCHEMA)
        if not db.execute("SELECT 1 FROM players WHERE name='admin'").fetchone():
            secret = secrets.token_urlsafe(22)
            recovery = secrets.token_urlsafe(22)
            with Path(dbpath).with_name("admin.txt").open("x", encoding="utf8") as f:
                f.write(
                    f"Username: admin\nInitial password: {secret}\nRecovery code: {recovery}\n"
                )
            db.execute(
                "INSERT INTO players(name,pass,recovery) VALUES('admin',?,?)",
                (password(secret), digest(recovery)),
            )
            db.commit()
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.db = dbpath

    return httpd


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--port", type=int, default=8787)
    options = cli.parse_args()
    folder = Path.home() / ".royalplus-demo"
    folder.mkdir(exist_ok=True, mode=0o700)
    server = make_server(options.port, folder / "players.sqlite3")
    print(
        f"Local demo http://127.0.0.1:{server.server_port}\nInitial administrator details in {folder}/admin.txt",
        flush=True,
    )
    server.serve_forever()
