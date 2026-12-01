"""Serve the local preview with byte ranges so browsers can seek its audio."""
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # The review server only exposes this project, on loopback.
        super().__init__(*args, directory=str(Path(__file__).resolve().parent), **kwargs)

    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        range_header = self.headers.get("Range")
        if not range_header or not path.is_file():
            return super().send_head()

        match = re.fullmatch(r"bytes=(\d+)-(\d*)", range_header)
        size = path.stat().st_size
        if not match:
            return super().send_head()
        start = int(match[1])
        end = min(int(match[2]) if match[2] else size - 1, size - 1)
        if start > end:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return None

        file = path.open("rb")
        file.seek(start)
        self.remaining = end - start + 1
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self.remaining))
        self.end_headers()
        return file

    def copyfile(self, source, output):
        if self.remaining is None:
            return super().copyfile(source, output)
        # A partial response must stop at the requested end, even when more data exists.
        while self.remaining:
            chunk = source.read(min(self.remaining, 65536))
            if not chunk:
                break
            output.write(chunk)
            self.remaining -= len(chunk)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 3212), PreviewHandler) as server:
        server.serve_forever()
