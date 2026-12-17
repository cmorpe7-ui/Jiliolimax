import json, secrets, tempfile, threading, unittest
from http.client import HTTPConnection
from pathlib import Path
from server import make_server


class Demo(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.server = make_server(0, self.root / "test.sqlite3")
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        self.cookie = ""
        self.uid = None

    def post(self, action, expected=200, **data):
        c = HTTPConnection("127.0.0.1", self.server.server_port)
        headers = {
            "Origin": "http://127.0.0.1:" + str(self.server.server_port),
            "Content-Type": "application/json",
            "Cookie": self.cookie,
        }
        c.request(
            "POST", "/api/" + action, json.dumps(dict(player=self.uid, **data)), headers
        )
        r = c.getresponse()
        body = json.loads(r.read())
        c.close()
        self.assertEqual(r.status, expected, body.get("error"))
        if r.getheader("Set-Cookie"):
            self.cookie = r.getheader("Set-Cookie").split(";")[0]
        if body.get("player"):
            self.uid = body["player"]["id"]
        return body

    def register(self):
        otp = self.post("code", name="player")["demoInbox"]
        return self.post(
            "register", name="player", password="example password", code=otp
        )

    def test_account(self):
        self.post("admin", 403)
        self.post(
            "register", 400, name="player", password="example password", code="000"
        )
        result = self.register()
        self.post("admin", 403)
        self.post(
            "prefs",
            favorites=["fortune-gems"],
            recent=["color-game"],
            avatar="lion-link",
        )
        self.post("support", message="Test ticket")
        self.post("logout")
        self.post("support", 401, message="No session")
        pw = (self.root / "admin.txt").read_text().splitlines()[1].split(": ")[1]
        self.post("login", name="admin", password=pw)
        admin = self.post("admin")
        self.assertEqual(len(admin["players"]), 2)
        self.assertNotIn("pass", admin["players"][0])
        self.post("reply", id=admin["tickets"][0]["id"], reply="Answered")
        self.post("logout")
        reset = dict(
            name="player", password="changed password", recovery=result["recovery"]
        )
        player = self.post("recover", **reset)["player"]
        self.assertEqual(player["tickets"][0]["reply"], "Answered")
        self.assertEqual(player["prefs"]["favorites"], ["fortune-gems"])
        self.post("recover", 400, **reset)
        self.post("login", 400, name="player", password="example password")
        self.post("login", name="player", password=reset["password"])

    def test_credit_limits(self):
        self.register()
        self.post("limits", daily=10000, minutes=0)
        tx = dict(version=0, nonce=secrets.token_hex(10), kind="add", delta=10000)
        for _ in range(2):
            self.assertEqual(self.post("wallet", **tx)["player"]["balance"], 1010000)
        tx["nonce"] = secrets.token_hex(10)
        self.post("wallet", 409, **tx)
        tx["version"] = 1
        self.post("wallet", 400, **tx)
        tx.update(kind="play", delta=-500, game="color-game")
        self.assertEqual(self.post("wallet", **tx)["player"]["balance"], 1009500)
        tx.update(nonce=secrets.token_hex(10), version=2, delta=-99999999)
        self.post("wallet", 400, **tx)
        self.post("limits", daily=0, minutes=15)
        tx["delta"] = 100
        self.post("wallet", 400, **tx)
        self.assertEqual(self.post("state")["player"]["balance"], 1009500)

    def test_private_files(self):
        for path in [
            "/admin.txt",
            "/players.sqlite3",
            "/server.py",
            "/.git/config",
            "/games/../server.py",
        ]:
            c = HTTPConnection("127.0.0.1", self.server.server_port)
            c.request("GET", path)
            r = c.getresponse()
            self.assertEqual(r.status, 404)
            r.read()
            c.close()
