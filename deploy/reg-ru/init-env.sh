#!/bin/sh
set -eu
domain=${1:?Usage: sh init-env.sh preview.example.ru}
case "$domain" in *[!a-zA-Z0-9.-]*|.*|*..*|*.) echo "Specify only a DNS hostname" >&2; exit 1;; esac
umask 077
set -C
password=$(openssl rand -hex 32)
secret=$(openssl rand -hex 48)
printf 'DOMAIN=%s\nPOSTGRES_PASSWORD=%s\nPAYLOAD_SECRET=%s\n' "$domain" "$password" "$secret" > .env
