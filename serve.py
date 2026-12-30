"""Server preview lokal (mendukung Range supaya video bisa di-seek, termasuk di Safari)."""
import functools, http.server, io, os, re, threading, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        m = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
        if not m or not any(m.groups()) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        a, b = m.groups()
        start = int(a) if a else max(0, size - int(b))
        end = min(int(b), size - 1) if a and b else size - 1
        if start > end:
            self.send_error(416)
            return None
        with open(path, "rb") as f:
            f.seek(start)
            data = f.read(end - start + 1)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        return io.BytesIO(data)

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True

    def log_message(self, *args):
        pass

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # browser meminta banyak file sekaligus; antrean default (5) terlalu kecil

if __name__ == "__main__":
    server = Server(("127.0.0.1", 5500), functools.partial(Handler, directory=ROOT))
    url = "http://localhost:5500"
    print(f"Preview jalan di {url} (Ctrl+C untuk berhenti)")
    threading.Timer(0.8, webbrowser.open, [url]).start()
    server.serve_forever()
