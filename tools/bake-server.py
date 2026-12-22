"""Local server for baking the study's light. It serves this folder with caching disabled and
accepts POST /save/<name> from the page, writing the file into baked/.
Usage, from the folder that holds index.html:  py tools/bake-server.py . 8651
"""
import http.server, os, re, sys

ROOT = os.path.abspath(sys.argv[1])
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8651
NAME = re.compile(r'^[A-Za-z0-9_.-]+\.(bin|json|txt|png)$')


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_POST(self):
        if not self.path.startswith('/save/'):
            self.send_error(404)
            return
        name = self.path[len('/save/'):]
        if not NAME.match(name):
            self.send_error(400, 'bad name')
            return
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        os.makedirs(os.path.join(ROOT, 'baked'), exist_ok=True)
        with open(os.path.join(ROOT, 'baked', name), 'wb') as f:
            f.write(data)
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain')
        self.end_headers()
        self.wfile.write(b'saved %d bytes' % len(data))

    def log_message(self, fmt, *args):
        if self.command == 'POST':
            super().log_message(fmt, *args)


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the page asks for dozens of files at once


Server(('127.0.0.1', PORT), Handler).serve_forever()
