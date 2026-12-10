"""Send Python code to the running Blender MCP add-on socket bridge."""

import json
import socket
import sys
from pathlib import Path


def main() -> None:
    code = Path(sys.argv[1]).read_text(encoding="utf-8")
    request = {"type": "execute", "code": code, "strict_json": True}
    with socket.create_connection(("127.0.0.1", 9876), timeout=10) as client:
        client.settimeout(120)
        client.sendall(json.dumps(request).encode("utf-8") + b"\0")
        response = bytearray()
        while b"\0" not in response:
            chunk = client.recv(65536)
            if not chunk:
                raise ConnectionError("Blender closed the socket without a response")
            response.extend(chunk)
    print(json.dumps(json.loads(response.split(b"\0", 1)[0]), indent=2))


if __name__ == "__main__":
    main()
