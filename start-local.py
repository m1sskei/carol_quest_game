from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import os, webbrowser, socket, re

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

def get_port(candidates=(8844, 8845, 8846, 8850, 8860)):
    for port in candidates:
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return port
            except OSError:
                pass
    raise SystemExit("Cannot start Carol Quest v5.17.0-20261204: no free localhost port found.")

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlsplit(self.path)
        if parsed.path in ("/", "/index.html"):
            self.path = "/CAROL_QUEST_PLAY.html" + (("?" + parsed.query) if parsed.query else "")
        super().do_GET()

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()
        try:
            source = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        size = os.fstat(source.fileno()).st_size
        start, end, status = 0, size - 1, 200
        range_header = self.headers.get("Range")

        if range_header:
            match = re.fullmatch(r"bytes=(\d*)-(\d*)", range_header.strip())
            if not match or (not match.group(1) and not match.group(2)) or size <= 0:
                source.close()
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.send_header("Accept-Ranges", "bytes")
                self.end_headers()
                return None

            first, last = match.groups()
            if not first:
                suffix = int(last)
                if suffix <= 0:
                    source.close()
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.send_header("Accept-Ranges", "bytes")
                    self.end_headers()
                    return None
                start = max(0, size - suffix)
                end = size - 1
            else:
                start = int(first)
                end = min(int(last), size - 1) if last else size - 1

            if start < 0 or start >= size or end < start:
                source.close()
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.send_header("Accept-Ranges", "bytes")
                self.end_headers()
                return None
            status = 206

        length = max(0, end - start + 1)
        self.send_response(status)
        self.send_header("Content-type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        source.seek(start)
        self._remaining_bytes = length
        return source

    def copyfile(self, source, outputfile):
        remaining = getattr(self, "_remaining_bytes", None)
        if remaining is None:
            return super().copyfile(source, outputfile)
        while remaining > 0:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

port = get_port()
try:
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
except OSError as exc:
    raise SystemExit(f"Cannot start Carol Quest v5.17.0-20261204: {exc}. Close the old server and try again.")
url = f"http://127.0.0.1:{port}/CAROL_QUEST_PLAY.html?build=5.17.0-20261204"
print(f"Carol Quest v5.17.0-20261204 ready: {url}", flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
