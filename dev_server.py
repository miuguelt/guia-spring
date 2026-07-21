import os
import sys
import time
import threading
import http.server
import socketserver

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

def resolve_web_port():
    """Usa el registro central cuando existe y conserva un fallback portable."""
    registry_config = os.path.join(
        os.path.expanduser("~"),
        "Documents", "Aplicaciones", "_infrastructure", "devbraind", "config"
    )
    if os.path.exists(os.path.join(registry_config, "ports_loader.py")):
        try:
            sys.path.insert(0, registry_config)
            from ports_loader import get_port
            return int(get_port("guia-spring-web"))
        except (ImportError, KeyError, OSError, ValueError):
            pass
    return int(os.environ.get("GUIA_SPRING_WEB_PORT", "25026"))

# Redirigir stdout y stderr a logs locales en UTF-8 si corremos en background (sin terminal interactiva)
try:
    script_dir = SCRIPT_DIR
    
    # Comprobar si no es una terminal interactiva (ej. arrancado por Start-Process Hidden)
    if sys.stdout is None or not hasattr(sys.stdout, 'isatty') or not sys.stdout.isatty():
        logs_dir = os.path.join(script_dir, "logs")
        os.makedirs(logs_dir, exist_ok=True)
        sys.stdout = open(os.path.join(logs_dir, "server_dev_out.log"), "w", encoding="utf-8")
        sys.stderr = open(os.path.join(logs_dir, "server_dev_err.log"), "w", encoding="utf-8")
except Exception:
    pass

# Sobrescribir print si sys.stdout sigue siendo None para evitar caídas fatales
if sys.stdout is None:
    def print(*args, **kwargs):
        pass

PORT = resolve_web_port()
DIRECTORY = "web"
clients = []
last_modified = {}

def get_all_files():
    files = []
    # Escaneamos recursivamente el directorio web
    for root, _, filenames in os.walk(DIRECTORY):
        for f in filenames:
            files.append(os.path.join(root, f))
    return files

def watch_files():
    global last_modified
    # Estado inicial de los archivos
    for f in get_all_files():
        try:
            last_modified[f] = os.path.getmtime(f)
        except Exception:
            pass
            
    while True:
        time.sleep(0.5)
        changed = False
        current_files = get_all_files()
        
        # Detectar modificaciones o archivos nuevos
        for f in current_files:
            try:
                mtime = os.path.getmtime(f)
                if f not in last_modified or mtime > last_modified[f]:
                    last_modified[f] = mtime
                    changed = True
            except Exception:
                pass
                
        # Detectar eliminaciones
        for f in list(last_modified.keys()):
            if f not in current_files:
                del last_modified[f]
                changed = True
                
        if changed:
            print("[Hot Reload] Cambio detectado. Notificando a los clientes...")
            for client in list(clients):
                try:
                    client.write(b"data: reload\n\n")
                    client.flush()
                except Exception:
                    if client in clients:
                        clients.remove(client)

class LiveReloadHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
        
    def log_message(self, format, *args):
        # Enviar logs a stdout en lugar de stderr para evitar NativeCommandError en PowerShell al redirigir
        try:
            sys.stdout.write("%s - - [%s] %s\n" %
                             (self.address_string(),
                              self.log_date_time_string(),
                              format % args))
            sys.stdout.flush()
        except Exception:
            pass

    def end_headers(self):
        # Desactivar cache por completo para evitar que el navegador guarde el JS/CSS
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()
        
    def do_GET(self):
        # Endpoint para Server-Sent Events (SSE)
        if self.path == '/events':
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream')
            self.send_header('Cache-Control', 'no-cache')
            self.send_header('Connection', 'keep-alive')
            self.end_headers()
            clients.append(self.wfile)
            print(f"[Hot Reload] Cliente conectado ({len(clients)} total)")
            
            # Mantener la conexión abierta con pings para evitar timeouts
            while self.wfile in clients:
                try:
                    self.wfile.write(b": ping\n\n")
                    self.wfile.flush()
                    time.sleep(10)
                except Exception:
                    if self.wfile in clients:
                        clients.remove(self.wfile)
                    break
            return

        # Servir archivos inyectando el script de reload si es un archivo HTML
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, 'index.html')
            
        if path.endswith('.html') and os.path.exists(path):
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Inyectar script de LiveReload antes del fin del body
                reload_script = """
                <!-- Script inyectado para Hot Reload por DevBrain -->
                <script>
                  (function() {
                    const source = new EventSource('/events');
                    source.onmessage = function(event) {
                      if (event.data === 'reload') {
                        console.log('[DevBrain] Hot reload activado. Recargando página...');
                        location.reload();
                      }
                    };
                    source.onerror = function() {
                      // Reintentar conexión si el servidor se cae
                      setTimeout(() => {
                        console.log('[DevBrain] Intentando reconectar a Server-Sent Events...');
                      }, 3000);
                    };
                  })();
                </script>
                """
                if '</body>' in content:
                    content = content.replace('</body>', reload_script + '</body>')
                else:
                    content += reload_script
                    
                content_bytes = content.encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(content_bytes)))
                self.end_headers()
                self.wfile.write(content_bytes)
                return
            except Exception as e:
                print(f"[Error] Fallo inyectando Hot Reload: {e}")
                
        super().do_GET()

if __name__ == '__main__':
    # Hilo daemon para vigilar los archivos
    t = threading.Thread(target=watch_files, daemon=True)
    t.start()
    
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("", PORT), LiveReloadHandler) as httpd:
        print(f"Servidor de desarrollo activo en http://localhost:{PORT}")
        print("Soporte para Hot Reload (LiveReload) activado.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("Cerrando servidor...")
