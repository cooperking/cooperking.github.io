# Stand-in for the mailer: keeps what it is sent in /home/claude/mails.jsonl. python3 mail.py, on port 8791
import http.server,json
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(s):
        b=json.loads(s.rfile.read(int(s.headers['content-length'])));ok=b.get('key')=='testkey'
        if ok:open('/home/claude/mails.jsonl','a').write(json.dumps(b)+'\n')
        s.send_response(200);s.end_headers();s.wfile.write(json.dumps({'ok':ok}).encode())
    def log_message(s,*a):pass
http.server.HTTPServer(('',8791),H).serve_forever()
