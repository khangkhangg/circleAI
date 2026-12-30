"""A real service beside a fake base app, for the web's end-to-end test. Run from `service`. Prints its port."""
import os
import tempfile
import threading
from http.server import ThreadingHTTPServer

from circleai.api import server
from circleai.db import connect
from tests.test_inbox import FakeOrbit

os.environ["CIRCLEAI_DEMO_SPEECH"] = "1"  # the end-to-end test reads the sample transcript
orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
orbit.store = {"tasks": {}, "milestones": {}}
threading.Thread(target=orbit.serve_forever, daemon=True).start()
files = tempfile.mkdtemp()
httpd = server(f"http://127.0.0.1:{orbit.server_port}", 0, db_path=os.path.join(files, "db.sqlite"), files=files, inline=True)
db = connect(httpd.db_path)
# the server's clock for the reported case: 06:47 on 14 Dec in Vietnam is still 13 Dec in UTC
db.execute("CREATE TRIGGER clock AFTER INSERT ON notes BEGIN UPDATE notes SET created_at = '2026-12-13T23:47:00Z' WHERE id = new.id; END")
db.close()
print(httpd.server_port, flush=True)
httpd.serve_forever()
