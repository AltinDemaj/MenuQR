#!/usr/bin/env bash
# Exposes local dev server via Cloudflare quick tunnel (HTTPS for phone testing).
PORT="${PORT:-3000}"
TARGET="http://127.0.0.1:${PORT}"
CLOUDFLARED="${CLOUDFLARED:-/tmp/cloudflared}"

if [[ ! -x "$CLOUDFLARED" ]]; then
  echo "Downloading cloudflared..."
  curl -fsSL -o "$CLOUDFLARED" \
    https://github.com/cloudflare/cloudflared/releases/download/2025.4.0/cloudflared-linux-amd64
  chmod +x "$CLOUDFLARED"
fi

echo "Tunneling ${TARGET} → public HTTPS"
echo "Copy the https://….trycloudflare.com URL to your phone."
exec "$CLOUDFLARED" tunnel --url "$TARGET"
