# DEV ONLY: serves park-job on http://localhost:8642 (like python -m http.server) and saves F1 notes from devchat.js.
# Adds devchat.js to index.html as it is served, so the file itself never contains it.
# POST /devnote -> .devnotes/<time>.png + .devnotes/<time>.json. Process them with DEVNOTES. Run: python devserve.py
import base64, datetime, http.server, json, os

ROOT = os.path.dirname(os.path.abspath(__file__))
NOTES = os.path.join(ROOT, '.devnotes')
MAX = 15 * 1024 * 1024  # a phone-size canvas PNG is well under this


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')  # always load the latest edits while testing
        super().end_headers()

    def do_GET(self):
        if self.path.split('?')[0] not in ('/', '/index.html'):
            return super().do_GET()
        with open(os.path.join(ROOT, 'index.html'), 'rb') as f:
            page = f.read().replace(b'</body>', b'<script src="devchat.js"></script></body>')
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)

    def do_POST(self):
        if self.path != '/devnote':
            return self.send_error(404)
        n = int(self.headers.get('Content-Length') or 0)
        if not 0 < n <= MAX:
            return self.send_error(413, 'Note too big or empty')
        try:
            d = json.loads(self.rfile.read(n))
            note = str(d['note']).strip()[:4000]
            if not note:
                raise ValueError('empty note')
            png = str(d.get('png') or '')
            img = base64.b64decode(png.split(',', 1)[1]) if png.startswith('data:image/png;base64,') else b''
        except Exception as e:
            return self.send_error(400, f'Bad note: {e}')
        os.makedirs(NOTES, exist_ok=True)
        name = datetime.datetime.now().strftime('%Y-%m-%d_%H-%M-%S')
        while os.path.exists(os.path.join(NOTES, name + '.json')):
            name += '_'
        if img:
            with open(os.path.join(NOTES, name + '.png'), 'wb') as f:
                f.write(img)
        rec = {'note': note, 'time': datetime.datetime.now().isoformat(timespec='seconds'),
               'screenshot': name + '.png' if img else None, 'page': d.get('page'),
               'game': d.get('game') or {}, 'errors': d.get('errors') or [], 'processed': False}
        with open(os.path.join(NOTES, name + '.json'), 'w', encoding='utf-8') as f:
            json.dump(rec, f, indent=2)
        body = json.dumps({'name': name}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    print('Park Job dev server: http://localhost:8642/  (F1 in game = note to Claude)')
    http.server.ThreadingHTTPServer(('127.0.0.1', 8642), H).serve_forever()
