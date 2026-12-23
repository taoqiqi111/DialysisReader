#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
rev=ada227e0818e9012a96f5cc98da1e8547df5b491
if [ -n "${CDS_SOURCE:-}" ]; then
  cp -R "$CDS_SOURCE" "$tmp/cds"
else
  git clone https://github.com/toddegray/traceable-cds.git "$tmp/cds"
fi
git -C "$tmp/cds" checkout --detach "$rev"
cp -r "$tmp/cds/typescript/src" "$tmp/src"
npm install --prefix "$tmp" --ignore-scripts esbuild@0.28.2 @noble/hashes@2.5.1
# Replace only the Node-only synchronous hash with browser SHA-256.
sed -i 's|import { createHash } from "node:crypto";|import {sha256} from "@noble/hashes/sha2.js"; import {bytesToHex} from "@noble/hashes/utils.js";|;s|createHash("sha256").update(canonical, "ascii").digest("hex")|bytesToHex(sha256(Uint8Array.from(canonical.split(""), c => c.charCodeAt(0))))|' "$tmp/src/fingerprint.ts"
cat > "$tmp/export.ts" <<'TS'
export { Engine, defineRule } from "./src/engine"
export { sha256 } from "@noble/hashes/sha2.js"
export { bytesToHex } from "@noble/hashes/utils.js"
TS
"$tmp/node_modules/.bin/esbuild" "$tmp/export.ts" --bundle --target=chrome80 --global-name=TraceCDS --outfile=assets/trace.js
cat "$tmp/cds/LICENSE" "$tmp/cds/DISCLAIMER.md" "$tmp/node_modules/@noble/hashes/LICENSE" > assets/trace-licenses.txt
