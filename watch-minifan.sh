#!/bin/sh

set -eu

ROUTER="root@10.0.0.1"
LOCAL_DIR="package/luci-app-minifan/htdocs/luci-static/resources/view/minifan"
REMOTE_DIR="/www/luci-static/resources/view/minifan"

ssh "$ROUTER" "mkdir -p '$REMOTE_DIR'"

scp -O "$LOCAL_DIR/index.js" \
    "$ROUTER:$REMOTE_DIR/index.js"

inotifywait \
    -m \
    -e close_write,moved_to,create \
    --format '%f' \
    "$LOCAL_DIR" |
while read -r filename; do
    [ "$filename" = "index.js" ] || continue

    echo "[$(date '+%H:%M:%S')] 上传 index.js"

    scp -O -q "$LOCAL_DIR/index.js" \
        "$ROUTER:$REMOTE_DIR/index.js"
done