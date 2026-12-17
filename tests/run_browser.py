"""Run from the project root with python -m tests.run_browser."""

import subprocess, tempfile, threading
from pathlib import Path
from server import make_server

with tempfile.TemporaryDirectory() as folder:
    service = make_server(0, Path(folder) / "test.sqlite3")
    threading.Thread(target=service.serve_forever, daemon=True).start()
    try:
        subprocess.run(
            ["node", "tests/browser.cjs", str(service.server_port), "fixture"],
            input=(Path(folder) / "admin.txt").read_text().splitlines()[1].split(": ")[1],
            text=True,
            check=True,
        )
    finally:
        service.shutdown()
        service.server_close()
