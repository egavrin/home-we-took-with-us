"""Start the offline player on this computer. Python 3, standard library only."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


class PlayerFiles(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".webp": "image/webp",
                      ".woff": "font/woff", ".ao": "application/octet-stream"}

    def end_headers(self):
        # Revalidate scripts and replaceable keepsakes when this port is reused.
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        root = Path(self.directory)
        if path == root:
            self.path = "/index.html"
        elif not (path.is_file() and root in path.parents
                  and (path.relative_to(root).parts[0] in {"src", "assets", "vendor"}
                       or path.name in {"index.html", "style.css"})):
            self.send_error(404)
            return None
        return super().send_head()

    def log_message(self, *_):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--port", type=int, default=0, help="Local port. The default picks an available port.")
    args = parser.parse_args()
    handler = functools.partial(PlayerFiles, directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Home We Took With Us   {url}\nKeep this window open. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
