"""Loopback-only play-credit service. Run python server.py, no dependencies."""

import argparse, hashlib, hmac, json, mimetypes, re, secrets, sqlite3, time
from contextlib import closing
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
GAMES = set(
    re.findall(
        r"id: '([^']+)', +title:", (ROOT / "index.html").read_text(encoding="utf8")
    )
)
SCHEMA = """
CREATE TABLE IF NOT EXISTS players(
 id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, pass TEXT, recovery TEXT,
 avatar TEXT DEFAULT 'crown', balance INTEGER DEFAULT 1000000, version INTEGER DEFAULT 0,
 prefs TEXT DEFAULT '{}', paused INTEGER DEFAULT 0, daily INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, player INTEGER, expires INTEGER);
CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, player INTEGER, stamp INTEGER, kind TEXT,
 game TEXT, delta INTEGER, balance INTEGER, nonce TEXT, UNIQUE(player,nonce));
CREATE INDEX IF NOT EXISTS by_player ON ledger(player, id);
CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, player INTEGER, stamp INTEGER, message TEXT, reply TEXT);
CREATE TABLE IF NOT EXISTS codes(name TEXT PRIMARY KEY, digest TEXT, expires INTEGER);
CREATE TABLE IF NOT EXISTS attempts(stamp INTEGER);
"""


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def password(s, salt=None):
    salt = salt or secrets.token_hex(16)
    return (
        salt
        + ":"
        + hashlib.pbkdf2_hmac("sha256", s.encode(), salt.encode(), 600000).hex()
    )


class Problem(Exception):
    def __init__(self, msg, status=400):
        self.status = status
        super().__init__(msg)


def require(check, msg="Invalid request", status=400):
    if not check:
        raise Problem(msg, status)


def rows(db, query, *args):
    return [dict(row) for row in db.execute(query, args)]


def summary(db, uid):
    p = db.execute(
        "SELECT id,name,avatar,balance,version,prefs,paused,daily FROM players WHERE id=?",
        (uid,),
    ).fetchone()
    if not p:
        return {"player": None}
    data = dict(p)
    data["prefs"] = json.loads(data["prefs"])
    data["history"] = rows(
        db,
        "SELECT stamp,kind,game,delta,balance FROM ledger WHERE player=? ORDER BY id DESC LIMIT 100",
        uid,
    )
    data["tickets"] = rows(
        db,
        "SELECT id,stamp,message,reply FROM tickets WHERE player=? ORDER BY id DESC LIMIT 25",
        uid,
    )
    return {"player": data}


def request(db, action, body, token):
    now = int(time.time())

    def string(key, limit=128):
        val = body.get(key, "")
        require(isinstance(val, str) and len(val) <= limit)
        return val

    def number(key, low, high):
        val = body.get(key)
        require(type(val) is int and low <= val <= high, "Amount or limit out of range")
        return val

    if action in ("login", "register", "recover", "code", "admin", "reply"):
        db.execute("DELETE FROM attempts WHERE stamp<?", (now - 60,))
        require(
            db.execute("SELECT count(*) FROM attempts").fetchone()[0] < 30,
            "Wait a minute before trying again",
            429,
        )
        db.execute("INSERT INTO attempts VALUES (?)", (now,))
        db.commit()
        db.execute("BEGIN IMMEDIATE")
    if action in ("admin", "reply"):
        require(
            db.execute(
                "SELECT 1 FROM sessions s JOIN players p ON p.id=s.player WHERE s.token=? AND s.expires>? AND p.name='admin'",
                (digest(token), now),
            ).fetchone(),
            "Administrator access required",
            403,
        )
        if action == "reply":
            reply = string("reply", 500).strip()
            require(reply)
            require(
                db.execute(
                    "UPDATE tickets SET reply=? WHERE id=?",
                    (reply, number("id", 1, 2**31)),
                ).rowcount
            )
        return dict(
            players=rows(
                db,
                "SELECT name,balance,paused,version FROM players ORDER BY id DESC LIMIT 100",
            ),
            tickets=rows(
                db,
                "SELECT t.id,p.name,t.message,t.reply FROM tickets t JOIN players p ON p.id=t.player ORDER BY t.id DESC LIMIT 100",
            ),
            ledger=rows(
                db,
                "SELECT p.name,l.kind,l.delta,l.game,l.stamp FROM ledger l JOIN players p ON p.id=l.player ORDER BY l.id DESC LIMIT 100",
            ),
        )
    db.execute("DELETE FROM sessions WHERE expires<=?", (now,))
    auth = db.execute(
        "SELECT player FROM sessions WHERE token=?", (digest(token),)
    ).fetchone()
    uid = auth[0] if auth else None
    if action == "state":
        return summary(db, uid)
    if action == "logout":
        db.execute("DELETE FROM sessions WHERE token=?", (digest(token),))
        return {"player": None, "_cookie": ""}
    if action in ("login", "register", "recover", "code"):
        name = string("name").strip().lower()
        require(
            re.fullmatch("[a-z0-9_]{3,24}", name),
            "Use 3–24 letters, digits or underscores",
        )
        if action == "code":
            otp = str(secrets.randbelow(1000000)).zfill(6)
            db.execute("DELETE FROM codes WHERE expires<=?", (now,))
            db.execute(
                "INSERT OR REPLACE INTO codes VALUES(?,?,?)",
                (name, digest(otp), now + 300),
            )
            return {"demoInbox": otp}
        pw = string("password")
        require(len(pw) >= 10, "Use at least 10 characters for your password")
        p = db.execute("SELECT * FROM players WHERE name=?", (name,)).fetchone()
        recovery = secrets.token_urlsafe(18)
        if action == "register":
            code = db.execute(
                "SELECT digest FROM codes WHERE name=? AND expires>?", (name, now)
            ).fetchone()
            require(
                code and hmac.compare_digest(code[0], digest(string("code"))),
                "Check the code in your demo inbox",
            )
            require(not p, "Name already registered")
            db.execute("DELETE FROM codes WHERE name=?", (name,))
            uid = db.execute(
                "INSERT INTO players(name,pass,recovery) VALUES (?,?,?)",
                (name, password(pw), digest(recovery)),
            ).lastrowid
            db.execute(
                "INSERT INTO ledger(player,stamp,kind,delta,balance) VALUES (?,?,'welcome',1000000,1000000)",
                (uid, now),
            )
        elif action == "recover":
            require(
                p and hmac.compare_digest(p["recovery"], digest(string("recovery"))),
                "Invalid recovery details",
            )
            uid = p["id"]
            db.execute("DELETE FROM sessions WHERE player=?", (uid,))
            db.execute(
                "UPDATE players SET pass=?,recovery=? WHERE id=?",
                (password(pw), digest(recovery), uid),
            )
        else:
            check = password(pw, p["pass"].split(":")[0] if p else None)
            require(p and hmac.compare_digest(check, p["pass"]), "Invalid login")
            uid = p["id"]
        session = secrets.token_urlsafe(32)
        db.execute("DELETE FROM sessions WHERE token=?", (digest(token),))
        db.execute(
            "INSERT INTO sessions VALUES (?,?,?)", (digest(session), uid, now + 43200)
        )
        result = summary(db, uid)
        result["_cookie"] = session
        if action != "login":
            result["recovery"] = recovery
        return result
    require(uid, "Please sign in again", 401)
    p = db.execute("SELECT * FROM players WHERE id=?", (uid,)).fetchone()
    require(body.get("player") == uid, "Account changed. Refresh the lobby.", 409)
    if action == "wallet":
        nonce = string("nonce")
        require(re.fullmatch("[a-zA-Z0-9-]{12,80}", nonce))
        if db.execute(
            "SELECT 1 FROM ledger WHERE player=? AND nonce=?", (uid, nonce)
        ).fetchone():
            return summary(db, uid)
        require(
            p["version"] == body.get("version"),
            "Balance changed in another tab. Reopen the game.",
            409,
        )
        kind = string("kind")
        game = string("game")
        delta = number("delta", -(10**12), 10**12)
        require(delta != 0)
        require(kind in ("add", "remove", "play"))
        if kind != "remove":
            require(p["paused"] <= now, "Play break is active")
        if kind == "play":
            require(game in GAMES)
        else:
            require(
                not game
                and 10000 <= abs(delta) <= 100000000
                and (delta > 0) == (kind == "add"),
                "Use 100 to 1,000,000 demo credits",
            )
        if kind == "add" and p["daily"]:
            used = db.execute(
                "SELECT coalesce(sum(delta),0) FROM ledger WHERE player=? AND kind='add' AND stamp>=?",
                (uid, now // 86400 * 86400),
            ).fetchone()[0]
            require(used + delta <= p["daily"], "Daily credit limit reached")
        balance = p["balance"] + delta
        require(0 <= balance <= 10**14, "Insufficient credits or balance limit reached")
        db.execute(
            "UPDATE players SET balance=?,version=version+1 WHERE id=?", (balance, uid)
        )
        db.execute(
            "INSERT INTO ledger(player,stamp,kind,game,delta,balance,nonce) VALUES(?,?,?,?,?,?,?)",
            (uid, now, kind, game, delta, balance, nonce),
        )
    elif action == "prefs":
        prefs = {}
        for key in ("favorites", "recent"):
            a = body.get(key, [])
            require(
                isinstance(a, list)
                and len(a) <= len(GAMES)
                and all(isinstance(v, str) and v in GAMES for v in a)
            )
            prefs[key] = list(dict.fromkeys(a))
        avatar = string("avatar")
        require(
            avatar in (GAMES - {"super-ace-deluxe", "wild-bounty-showdown"}) | {"crown"}
        )
        db.execute(
            "UPDATE players SET prefs=?,avatar=? WHERE id=?",
            (json.dumps(prefs), avatar, uid),
        )
    elif action == "limits":
        pause = number("minutes", 0, 10080)
        daily = number("daily", 0, 100000000)
        db.execute(
            "UPDATE players SET paused=max(paused,?),daily=? WHERE id=?",
            (now + pause * 60 if pause else 0, daily, uid),
        )
    elif action == "support":
        msg = string("message", 500).strip()
        require(msg, "Enter a message")
        db.execute(
            "INSERT INTO tickets(player,stamp,message) VALUES(?,?,?)", (uid, now, msg)
        )
    else:
        raise Problem("Unknown action", 404)
    return summary(db, uid)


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
