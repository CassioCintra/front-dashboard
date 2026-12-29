#!/bin/sh
# O nginx resolve o BFF só ao iniciar e encerra se o DNS ainda não responde.
set -eu
host=${BFF_URL#*://}
host=${host%%[:/]*}
until getent hosts "$host" >/dev/null; do
    echo "$0: aguardando o DNS resolver $host"
    sleep 1
done
