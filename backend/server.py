import http.server, socketserver, json, os, uuid

PORT = 8787
DATA_FILE = 'data.json'
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), '..', 'frontend')

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)

    def _send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, DELETE')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(204); self._send_cors_headers(); self.end_headers()

    def do_GET(self):
        if self.path == '/api/state':
            self.send_response(200); self._send_cors_headers()
            self.send_header('Content-type', 'application/json'); self.end_headers()
            with open(DATA_FILE, 'r') as f: state = json.load(f)
            self.wfile.write(json.dumps(state).encode('utf-8'))
        else: super().do_GET()

    def do_POST(self):
        if self.path == '/api/state':
            content_length = int(self.headers['Content-Length'])
            state = json.loads(self.rfile.read(content_length).decode('utf-8'))
            with open(DATA_FILE, 'w') as f: json.dump(state, f)
            self.send_response(200); self._send_cors_headers()
            self.send_header('Content-type', 'application/json'); self.end_headers()
            self.wfile.write(json.dumps({'status': 'success'}).encode('utf-8'))
        else:
            self.send_response(404); self._send_cors_headers()
            self.send_header('Content-type', 'application/json'); self.end_headers()
            self.wfile.write(json.dumps({'error': 'Not Found'}).encode('utf-8'))

if not os.path.exists(DATA_FILE):
    initial_data = {
        'products': [
            {'id': str(uuid.uuid4()), 'name': 'Product A', 'description': 'Desc A', 'agentId': None},
            {'id': str(uuid.uuid4()), 'name': 'Product B', 'description': 'Desc B', 'agentId': None},
            {'id': str(uuid.uuid4()), 'name': 'Product C', 'description': 'Desc C', 'agentId': None},
        ],
        'agents': [
            {'id': str(uuid.uuid4()), 'name': 'Agent 1', 'role': 'Role 1', 'color': 'red'},
            {'id': str(uuid.uuid4()), 'name': 'Agent 2', 'role': 'Role 2', 'color': 'blue'},
            {'id': str(uuid.uuid4()), 'name': 'Agent 3', 'role': 'Role 3', 'color': 'green'},
        ]
    }
    with open(DATA_FILE, 'w') as f: json.dump(initial_data, f)

with socketserver.TCPServer(("", PORT), MyHandler) as httpd: print(f"serving at port {PORT}"); httpd.serve_forever()