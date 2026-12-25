#!/bin/bash
# AWS'de (Lightsail ya da EC2) Ubuntu 24.04 makinesine kurulum. Güncellemek için de aynı komut çalıştırılır.
# Önce: makineye sabit IP ver, 80 ve 443 portlarını aç, alan adının A kaydını bu IP'ye yönlendir.
# Kullanım: sudo bash kur.sh oyun.ornek.com
set -euo pipefail
ALAN="${1:?Alan adı gerekli, ör. sudo bash kur.sh oyun.ornek.com}"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q && apt-get install -yq nodejs caddy git
if [ -d /opt/bilgic/.git ]; then git -C /opt/bilgic pull --ff-only; else git clone --depth 1 https://github.com/abdurrahmanayd1n/bilgic /opt/bilgic; fi
cat > /etc/systemd/system/bilgic.service <<'S'
[Unit]
Description=Bilgic online sunucusu
After=network.target
[Service]
ExecStart=/usr/bin/node /opt/bilgic/sunucu/sunucu.js
Environment=PORT=8765 PROXY=1 VERI=/var/lib/bilgic/siralama.json
DynamicUser=yes
StateDirectory=bilgic
Restart=always
[Install]
WantedBy=multi-user.target
S
# Caddy HTTPS sertifikasını kendisi alır ve yeniler
printf '%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:8765\n}\n' "$ALAN" > /etc/caddy/Caddyfile
systemctl daemon-reload && systemctl enable -q bilgic caddy && systemctl restart bilgic caddy
sleep 3 && curl -fsS -o /dev/null http://127.0.0.1:8765/ && echo "Sunucu çalışıyor: https://$ALAN"
