#!/bin/sh
# Sert l'appli en HTTP : les modules ES ne se chargent pas depuis file://.
cd "$(dirname "$0")" || exit 1
PORT="${1:-8137}"
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
echo "Sur ce Mac      : http://localhost:$PORT"
[ -n "$IP" ] && echo "Sur la tablette : http://$IP:$PORT (même Wi-Fi)"
# « no-cache » : le navigateur revérifie chaque fichier, donc un simple
# rechargement de la page suffit pour voir une modification.
exec python3 -c '
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

ThreadingHTTPServer(("", int(sys.argv[1])), Handler).serve_forever()
' "$PORT"
