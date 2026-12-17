"""Vercel entry point for the shared demo account service."""
import json
import os
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

import psycopg
from psycopg.rows import dict_row

from lib.accounts import Problem, SCHEMA, request, require

DDL = (SCHEMA.replace("INTEGER PRIMARY KEY", "BIGSERIAL PRIMARY KEY")
       .replace("INTEGER", "BIGINT").replace(" COLLATE NOCASE", ""))


class Postgres:
    """Serialize short demo ledger transactions like SQLite BEGIN IMMEDIATE."""

    def __init__(self, conn):
        self.conn = conn
        self.commit = conn.commit
        self.execute("BEGIN IMMEDIATE")
        if not conn.execute("SELECT to_regclass('public.players') AS players").fetchone()["players"]:
            conn.execute(DDL)
        seed = os.environ.get("DEMO_ADMIN_HASHES")
        if seed:
            pw, recovery = seed.strip().split(",")
            conn.execute(
                "INSERT INTO players(name,pass,recovery) VALUES('admin',%s,%s) ON CONFLICT(name) DO NOTHING",
                (pw, recovery),
            )

    def execute(self, sql, args=()):
        if sql == "BEGIN IMMEDIATE":
            return self.conn.execute("SELECT pg_advisory_xact_lock(731903)")
        return self.conn.execute(sql.replace("?", "%s"), args)


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        cookie = None
        try:
            require(self.headers.get("Origin") == "https://" + self.headers["Host"],
                    "Invalid origin", 403)
            require(self.headers.get_content_type() == "application/json")
            size = int(self.headers.get("Content-Length", "0"))
            require(0 < size <= 8192)
            body = json.loads(self.rfile.read(size))
            require(type(body) is dict)
            action = parse_qs(urlsplit(self.path).query).get("action", [""])[0]
            session = SimpleCookie(self.headers.get("Cookie", "")).get("__Host-rp")
            if action == "state" and not session:
                result = {"player": None}
            else:
                with psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row,
                                     connect_timeout=7, prepare_threshold=None) as conn:
                    result = request(Postgres(conn), action, body, session.value if session else "")
            cookie = result.pop("_cookie", None)
            status = 200
        except Problem as exc:
            result, status = {"error": str(exc)}, exc.status
        except (ValueError, RecursionError):
            result, status = {"error": "Invalid input"}, 400
        except (psycopg.Error, KeyError) as exc:
            print("Account service unavailable", type(exc).__name__)
            result, status = {"error": "Account service unavailable"}, 503
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "private, no-store")
        if cookie is not None:
            self.send_header("Set-Cookie",
                f"__Host-rp={cookie}; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age={43200 if cookie else 0}")
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())
