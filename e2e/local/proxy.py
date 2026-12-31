"""Stand-in for the Pi's nginx (listen 5281): /ai/ -> python service, everything else -> Orbit.
Same rules as ~/circleai-data/nginx/nginx.conf: 10 MB body limit, 300 s read timeout, Host and
X-Forwarded-For passed on, Upgrade (websocket) tunnelled. No gzip (nginx gzips text over 1 KB).
Usage: python proxy.py <listen_port> <orbit_port> <ai_port>"""
import http.client, select, socket, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LISTEN, ORBIT, AI = (int(a) for a in sys.argv[1:4])
HOP = {"connection", "keep-alive", "proxy-connection", "transfer-encoding", "te", "trailer", "upgrade"}

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def handle_any(self):
        port = AI if self.path.startswith("/ai/") else ORBIT
        n = int(self.headers.get("Content-Length") or 0)
        if n > 10 * 1024 * 1024:
            self.send_error(413); self.close_connection = True; return
        if self.headers.get("Upgrade"): return self.tunnel(port)
        body = self.rfile.read(n) if n else None
        hdr = {k: v for k, v in self.headers.items() if k.lower() not in HOP}
        hdr["X-Forwarded-For"] = self.client_address[0]
        try:
            c = http.client.HTTPConnection("127.0.0.1", port, timeout=300)
            c.request(self.command, self.path, body, hdr)
            r = c.getresponse()
        except OSError:
            self.send_error(502); return
        self.send_response(r.status, r.reason)
        known = r.getheader("Content-Length") is not None
        for k, v in r.getheaders():
            if k.lower() not in HOP: self.send_header(k, v)
        if not known: self.send_header("Connection", "close"); self.close_connection = True
        self.end_headers()
        try:
            if self.command != "HEAD":
                while chunk := r.read1(8192) if hasattr(r, "read1") else r.read(8192):
                    self.wfile.write(chunk); self.wfile.flush()
        except OSError:
            self.close_connection = True
        c.close()

    def tunnel(self, port):
        up = socket.create_connection(("127.0.0.1", port))
        head = f"{self.command} {self.path} HTTP/1.1\r\n" + "".join(f"{k}: {v}\r\n" for k, v in self.headers.items()) + "\r\n"
        up.sendall(head.encode())
        self.close_connection = True
        self.wfile.flush()
        socks = [self.connection, up]
        try:
            while True:
                ready, _, _ = select.select(socks, [], [], 300)
                if not ready: break
                for s in ready:
                    d = s.recv(65536)
                    if not d: return
                    (up if s is self.connection else self.connection).sendall(d)
        finally:
            up.close()

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = do_OPTIONS = handle_any

ThreadingHTTPServer.daemon_threads = True
ThreadingHTTPServer(("127.0.0.1", LISTEN), H).serve_forever()
