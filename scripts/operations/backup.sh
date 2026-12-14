#!/bin/sh
set -eu
umask 077
dst="${1:?Usage: backup.sh /absolute/private/directory}"
mkdir -p "$dst"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
docker compose exec -T db pg_dump -Fc -U astra astra > "$dst/$stamp.dump.part"
mv "$dst/$stamp.dump.part" "$dst/$stamp.dump"
if [ -d .local/photos ]; then tar -C .local -czf "$dst/$stamp.photos.tar.gz" photos; fi
