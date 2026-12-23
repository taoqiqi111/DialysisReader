var TraceCDS = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../../../../../tmp/tmp.BCF5tIxetb/export.ts
  var export_exports = {};
  __export(export_exports, {
    Engine: () => Engine,
    bytesToHex: () => bytesToHex,
    defineRule: () => defineRule,
    sha256: () => sha256
  });

  // ../../../../../tmp/tmp.BCF5tIxetb/node_modules/@noble/hashes/_u64.js
  var fromNumH = (n) => n / 2 ** 32 | 0;
  var fromNumL = (n) => n >>> 0;
  function setU64FromNum(view, byteOffset, n, isLE) {
    const h = fromNumH(n);
    const l = fromNumL(n);
    view.setUint32(byteOffset, isLE ? l : h, isLE);
    view.setUint32(byteOffset + 4, isLE ? h : l, isLE);
  }

  // ../../../../../tmp/tmp.BCF5tIxetb/node_modules/@noble/hashes/utils.js
  function isBytes(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
  }
  var atitle = (title) => title ? `"${title}" ` : "";
  function anumber(n, title = "") {
    if (typeof n !== "number")
      throw new TypeError(atitle(title) + "expected number, got " + typeof n);
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
    return n;
  }
  function abool(value, title = "") {
    if (typeof value !== "boolean")
      throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
    return value;
  }
  function abytes(value, length, title = "") {
    if (isBytes(value) && (length === void 0 || value.length === length))
      return value;
    if (length !== void 0)
      anumber(length, "length");
    const bytes = isBytes(value);
    const ofLen = length !== void 0 ? ` of length ${length}` : "";
    const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
    const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes)
      throw new TypeError(message);
    throw new RangeError(message);
  }
  function aexists(instance, checkFinished = true) {
    if (checkFinished !== true && checkFinished !== false)
      throw new TypeError('"checkFinished" expected boolean, got type=' + typeof checkFinished);
    if (instance.destroyed)
      throw new Error("hash was destroyed");
    if (checkFinished && instance.finished)
      throw new Error("digest() was already called");
  }
  function aoutput(out, instance) {
    abytes(out, void 0, "output");
    const min = instance.outputLen;
    if (!(out.length >= min)) {
      throw new RangeError('"output" expected length >= ' + min);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  var hasHexBuiltin = /* @__PURE__ */ (() => (
    // @ts-ignore
    typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
  ))();
  var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
  function bytesToHex(bytes) {
    abytes(bytes);
    if (hasHexBuiltin)
      return bytes.toHex();
    const batch = [];
    let hex = "";
    for (const byte of bytes) {
      batch.push(hexes[byte]);
      if (batch.length === 4096) {
        hex += batch.join("");
        batch.length = 0;
      }
    }
    return hex + batch.join("");
  }
  function _wrapShortHash(stateful, maxLen, direct, onlyDefaultOpts = false) {
    const U8_PROTOTYPE = Uint8Array.prototype;
    const GET_PROTOTYPE = Object.getPrototypeOf;
    const IS_VIEW = ArrayBuffer.isView;
    const HAS_OWN = Object.prototype.hasOwnProperty;
    const GET_TAG = Object.getOwnPropertyDescriptor(GET_PROTOTYPE(U8_PROTOTYPE), Symbol.toStringTag).get;
    const oneShot = (msg, opts) => (
      // These intrinsic checks cannot invoke input-controlled code: Proxies fail isView before
      // getPrototypeOf, while subclasses, Buffer, cross-realm views, and forged metadata stay on the
      // stateful path. Passing all checks guarantees a plain Uint8Array, so abytes(msg) is skipped.
      onlyDefaultOpts && opts !== void 0 || !IS_VIEW(msg) || GET_PROTOTYPE(msg) !== U8_PROTOTYPE || GET_TAG.call(msg) !== "Uint8Array" || HAS_OWN.call(msg, "length") || HAS_OWN.call(msg, "buffer") || HAS_OWN.call(msg, "byteOffset") || HAS_OWN.call(msg, "byteLength") || msg.length > maxLen ? stateful(msg, opts) : direct(msg, msg.length)
    );
    return Object.freeze(Object.assign(oneShot, stateful));
  }
  function _initHasher(hashC, hashCons, info) {
    const tmp = hashCons(void 0);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.canXOF = tmp.canXOF;
    hashC.create = (opts) => hashCons(opts);
    if (info)
      Object.assign(hashC, info);
    return Object.freeze(hashC);
  }
  function _createHasher(hashCons, info) {
    const hashC = (msg, opts) => {
      const h = hashCons(opts);
      try {
        return h.update(msg).digest();
      } catch (error) {
        h.destroy();
        throw error;
      }
    };
    return _initHasher(hashC, hashCons, info);
  }
  var oidNist = (suffix) => ({
    // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
    // Larger suffix values would need base-128 OID encoding and a different length byte.
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
  });

  // ../../../../../tmp/tmp.BCF5tIxetb/node_modules/@noble/hashes/_md.js
  var HashMD = class {
    blockLen;
    outputLen;
    canXOF = false;
    padOffset;
    isLE;
    // For partial updates less than block size
    buffer;
    view;
    finished = false;
    length = 0;
    pos = 0;
    destroyed = false;
    constructor(blockLen, outputLen, padOffset, isLE) {
      anumber(blockLen, "blockLen");
      anumber(outputLen, "outputLen");
      anumber(padOffset, "padOffset");
      abool(isLE, "isLE");
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      let processed = false;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          if (len - pos < 2 * blockLen && data.byteLength - pos >= blockLen) {
            buffer.set(len === blockLen ? data : data.subarray(pos, pos + blockLen));
            this.process(view, 0);
            buffer.fill(0);
            pos += blockLen;
            processed = true;
            continue;
          }
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          processed = true;
          continue;
        }
        buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
          processed = true;
        }
      }
      this.length += data.length;
      if (processed)
        this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      buffer.fill(0, pos);
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        buffer.fill(0);
      }
      setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
      this.process(view, 0);
      this.roundClean();
      const len = this.outputLen;
      const outLen = len / 4;
      const state = this.get();
      if (len % 4 || outLen > state.length)
        throw new Error("invalid outputLen");
      for (let i = 0, p = 0; i < outLen; i++, p += 4) {
        const w = state[i];
        if (isLE) {
          out[p] = w;
          out[p + 1] = w >>> 8;
          out[p + 2] = w >>> 16;
          out[p + 3] = w >>> 24;
        } else {
          out[p] = w >>> 24;
          out[p + 1] = w >>> 16;
          out[p + 2] = w >>> 8;
          out[p + 3] = w;
        }
      }
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneIntoMeta(to) {
      const { buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (pos)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  function _primeRoots(out, fn, check) {
    let h = 0;
    for (let p = 2, i = 0; i < out.length; p++) {
      let d = 2;
      while (p % d)
        d++;
      if (d === p) {
        const w = fn(p) % 1 * 2 ** 32 | 0;
        out[i++] = w;
        h = (h << 5) - h + w | 0;
      }
    }
    if (h !== check)
      throw new Error("invalid SHA2 constants");
    return out;
  }
  var SHA256_IV = /* @__PURE__ */ _primeRoots(
    /* @__PURE__ */ new Uint32Array(8),
    Math.sqrt,
    -1516613119
  );

  // ../../../../../tmp/tmp.BCF5tIxetb/node_modules/@noble/hashes/sha2.js
  var SHA256_K = /* @__PURE__ */ _primeRoots(
    /* @__PURE__ */ new Int32Array(64),
    Math.cbrt,
    -366505483
  );
  var SHA256_W = /* @__PURE__ */ new Int32Array(/* @__PURE__ */ new ArrayBuffer(64));
  var sha256OneShotBusy = false;
  function setBig32(out, pos, word) {
    out[pos] = word >>> 24;
    out[pos + 1] = word >>> 16;
    out[pos + 2] = word >>> 8;
    out[pos + 3] = word;
  }
  var SHA256_S = /* @__PURE__ */ new Int32Array(8);
  function sha256Compress(S, W) {
    let A = S[0], B = S[1], C = S[2], D = S[3], E = S[4], F = S[5], G = S[6], H = S[7];
    let T1 = 0, T2 = 0;
    for (let i = 0; i < 64; i += 2) {
      const j = i & 15;
      let w0 = W[j];
      if (i >= 16) {
        const W15 = W[j + 1 & 15], W2 = W[j + 14 & 15];
        w0 = (w0 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
        W[j] = w0;
      }
      T1 = ((H + SHA256_K[i] | 0) + w0 | 0) + (G ^ E & (F ^ G)) | 0;
      T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
      T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
      const j1 = i + 1 & 15;
      let w1 = W[j1];
      if (i >= 16) {
        const W15 = W[j1 + 1 & 15], W2 = W[j1 + 14 & 15];
        w1 = (w1 + ((W15 >>> 7 | W15 << 25) ^ (W15 >>> 18 | W15 << 14) ^ W15 >>> 3) | 0) + (W[j1 + 9 & 15] + ((W2 >>> 17 | W2 << 15) ^ (W2 >>> 19 | W2 << 13) ^ W2 >>> 10) | 0) | 0;
        W[j1] = w1;
      }
      T1 = ((H + SHA256_K[i + 1] | 0) + w1 | 0) + (G ^ E & (F ^ G)) | 0;
      T1 = T1 + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) | 0;
      T2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ C & (A ^ B)) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    S[0] = A + S[0] | 0;
    S[1] = B + S[1] | 0;
    S[2] = C + S[2] | 0;
    S[3] = D + S[3] | 0;
    S[4] = E + S[4] | 0;
    S[5] = F + S[5] | 0;
    S[6] = G + S[6] | 0;
    S[7] = H + S[7] | 0;
  }
  function sha256OneShotCore(input, len, IV, outputLen, W, S) {
    S.set(IV);
    for (let start = 0; ; start += 64) {
      const blockLen = Math.min(64, Math.max(0, len - start));
      let pos = 0;
      for (; pos + 4 <= blockLen; pos += 4) {
        const offset = start + pos;
        W[pos >>> 2] = input[offset] << 24 | input[offset + 1] << 16 | input[offset + 2] << 8 | input[offset + 3];
      }
      for (let i = pos >>> 2; i < 16; i++)
        W[i] = 0;
      let word = 0;
      let shift = 24;
      for (; pos < blockLen; pos++, shift -= 8)
        word |= input[start + pos] << shift;
      if (len >= start && blockLen < 64)
        W[pos >>> 2] = word | 128 << shift;
      const last = len - start < 56;
      if (last)
        W[15] = len * 8;
      sha256Compress(S, W);
      if (last)
        break;
    }
    const out = new Uint8Array(outputLen);
    for (let pos = 0; pos < outputLen; pos += 4)
      setBig32(out, pos, S[pos >>> 2]);
    return out;
  }
  function sha256HashOneShot(input, len, IV, outputLen) {
    const shared = !sha256OneShotBusy;
    const W = shared ? SHA256_W : new Int32Array(16);
    const S = shared ? SHA256_S : new Int32Array(8);
    if (shared)
      sha256OneShotBusy = true;
    try {
      return sha256OneShotCore(input, len, IV, outputLen, W, S);
    } finally {
      for (let i = 0; i < 16; i++)
        W[i] = 0;
      for (let i = 0; i < 8; i++)
        S[i] = 0;
      if (shared)
        sha256OneShotBusy = false;
    }
  }
  function sha256Wrap(stateful, IV) {
    const outputLen = stateful.outputLen;
    return _wrapShortHash(stateful, 119, (input, len) => sha256HashOneShot(input, len, IV, outputLen));
  }
  var SHA2_32B = class extends HashMD {
    // Chaining value in one Int32Array(8), updated in place by the shared sha256Compress().
    S;
    constructor(outputLen, IV) {
      super(64, outputLen, 8, false);
      const S = new Int32Array(8);
      S.set(IV);
      this.S = S;
    }
    get() {
      return this.S;
    }
    _cloneInto(to) {
      (to || (to = new this.constructor())).S.set(this.S);
      return this._cloneIntoMeta(to);
    }
    process(view, offset) {
      for (let i = 0; i < 16; i++, offset += 4)
        SHA256_W[i] = view.getInt32(offset, false);
      sha256Compress(this.S, SHA256_W);
    }
    roundClean() {
      for (let i = 0; i < 16; i++)
        SHA256_W[i] = 0;
    }
    destroy() {
      this.destroyed = true;
      this.buffer.fill(0);
      for (let i = 0; i < 8; i++)
        this.S[i] = 0;
    }
  };
  var _SHA256 = class extends SHA2_32B {
    constructor() {
      super(32, SHA256_IV);
    }
  };
  var sha256 = /* @__PURE__ */ sha256Wrap(
    /* @__PURE__ */ _createHasher(() => new _SHA256(), /* @__PURE__ */ oidNist(1)),
    SHA256_IV
  );

  // ../../../../../tmp/tmp.BCF5tIxetb/src/fingerprint.ts
  function _roundHalfAwayFromZero(x) {
    if (x >= 0) return Math.floor(x + 0.5);
    return Math.ceil(x - 0.5);
  }
  function _twoSigFig(x) {
    if (x === 0) return "0";
    if (Number.isNaN(x)) return "nan";
    if (x === Infinity) return "inf";
    if (x === -Infinity) return "-inf";
    const sign = x < 0 ? "-" : "";
    const absX = Math.abs(x);
    const exponent = Math.floor(Math.log10(absX));
    const factor = Math.pow(10, exponent - 1);
    let roundedInt = _roundHalfAwayFromZero(absX / factor);
    let exp = exponent;
    if (roundedInt === 100) {
      roundedInt = 10;
      exp = exp + 1;
    }
    const digits = String(roundedInt);
    if (exp >= 1) {
      return `${sign}${digits}${"0".repeat(exp - 1)}`;
    }
    if (exp === 0) {
      return `${sign}${digits[0]}.${digits[1]}`;
    }
    const leadingZeros = -exp - 1;
    return `${sign}0.${"0".repeat(leadingZeros)}${digits}`;
  }
  function valueRepr(value) {
    if (value === null || value === void 0) return "null";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") return _twoSigFig(value);
    if (typeof value === "string") return value.trim().toLowerCase();
    return canonicalJson(value).toLowerCase();
  }
  function canonicalJson(obj) {
    return JSON.stringify(obj, replacer(obj)).replace(
      /[-￿]/g,
      (ch) => "\\u" + ("0000" + ch.charCodeAt(0).toString(16)).slice(-4)
    );
  }
  function replacer(_root) {
    return function(_key, value) {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const sortedKeys = Object.keys(value).sort();
        const out = {};
        for (const k of sortedKeys) {
          out[k] = value[k];
        }
        return out;
      }
      return value;
    };
  }
  function fingerprint(rule_id, because) {
    const closure = collectClosure(because);
    const sortedBecause = closure.map((f) => ({ name: f.name, value_repr: valueRepr(f.value) })).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    const payload = { rule_id, because: sortedBecause };
    const canonical = canonicalJson(payload);
    const digest = bytesToHex(sha256(Uint8Array.from(canonical.split(""), (c) => c.charCodeAt(0))));
    return digest.slice(0, 16);
  }
  function collectClosure(roots) {
    const seen = /* @__PURE__ */ new Set();
    const closure = [];
    const stack = [...roots];
    while (stack.length > 0) {
      const f = stack.pop();
      const key = `${f.name}\0${valueRepr(f.value)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      closure.push(f);
      for (const p of f.parents) stack.push(p);
    }
    return closure;
  }

  // ../../../../../tmp/tmp.BCF5tIxetb/src/explain.ts
  function formatValue(value) {
    if (value === null || value === void 0) return "null";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") {
      if (Number.isNaN(value)) return "nan";
      if (value === Infinity) return "inf";
      if (value === -Infinity) return "-inf";
      if (Number.isInteger(value) && Math.abs(value) < 1e16) {
        return String(value);
      }
      return formatFloatFixed4dp(value);
    }
    return String(value);
  }
  function formatFloatFixed4dp(value) {
    let s = value.toFixed(4);
    if (s.includes(".")) {
      s = s.replace(/0+$/, "").replace(/\.$/, "");
    }
    return s === "-0" ? "0" : s;
  }
  function formatFactLabel(f) {
    const v = formatValue(f.value);
    return f.unit ? `${f.name} = ${v} ${f.unit}` : `${f.name} = ${v}`;
  }
  function renderTree(roots) {
    const lines = [];
    const visited = /* @__PURE__ */ new Set();
    function walk(facts, prefix) {
      const n = facts.length;
      for (let i = 0; i < n; i++) {
        const f = facts[i];
        const isLast = i === n - 1;
        const connector = isLast ? "\u2514\u2500 " : "\u251C\u2500 ";
        const childPrefix = prefix + (isLast ? "   " : "\u2502  ");
        lines.push(`${prefix}${connector}${formatFactLabel(f)}`);
        if (visited.has(f)) continue;
        visited.add(f);
        if (f.parents && f.parents.length > 0) {
          walk(f.parents, childPrefix);
        }
      }
    }
    walk(roots, "");
    return lines;
  }
  function formatCitations(alert) {
    const out = [];
    for (const c of alert.citations) {
      let line = `  \u2022 ${c.source}, ${c.identifier} (accessed ${c.accessed})`;
      if (c.quote) line += ` "${c.quote}"`;
      out.push(line);
    }
    return out;
  }
  function formatOverrides(alert) {
    return alert.override_options.map((o) => `  \u2022 ${o}`);
  }
  function explainAlert(alert) {
    const sev = alert.severity.toUpperCase();
    const lines = [];
    lines.push(`ALERT [${sev}]: ${alert.message}`);
    lines.push("");
    lines.push("DERIVATION:");
    lines.push(`  rule: ${alert.rule_id}`);
    if (alert.because.length > 0) {
      for (const tl of renderTree(alert.because)) {
        lines.push("  " + tl);
      }
    } else {
      lines.push("  (no supporting facts)");
    }
    lines.push("");
    lines.push("CITATIONS:");
    const citations = formatCitations(alert);
    if (citations.length > 0) lines.push(...citations);
    else lines.push("  (no citations)");
    lines.push("");
    lines.push("OVERRIDE OPTIONS:");
    const overrides = formatOverrides(alert);
    if (overrides.length > 0) lines.push(...overrides);
    else lines.push("  (no overrides)");
    lines.push("");
    lines.push(`FINGERPRINT: ${alert.fingerprint}`);
    return lines.join("\n") + "\n";
  }
  function traceJson(alert) {
    const seen = /* @__PURE__ */ new WeakSet();
    function factDict(f) {
      const out = {
        name: f.name,
        value: f.value,
        unit: f.unit,
        source: f.source,
        rule_id: f.rule_id
      };
      if (seen.has(f) || !f.parents || f.parents.length === 0) {
        out.parents = [];
      } else {
        seen.add(f);
        out.parents = f.parents.map(factDict);
      }
      return out;
    }
    return {
      rule_id: alert.rule_id,
      alert_kind: alert.alert_kind,
      message: alert.message,
      severity: alert.severity,
      fingerprint: alert.fingerprint,
      because: alert.because.map(factDict),
      citations: alert.citations.map((c) => ({
        source: c.source,
        identifier: c.identifier,
        accessed: c.accessed,
        quote: c.quote ?? null
      })),
      override_options: [...alert.override_options]
    };
  }

  // ../../../../../tmp/tmp.BCF5tIxetb/src/types.ts
  function fact(init) {
    const source = init.source ?? "input";
    const parents = init.parents ?? [];
    const rule_id = init.rule_id ?? null;
    if ((source === "input" || source === "reference") && parents.length > 0) {
      throw new Error(
        `Fact ${JSON.stringify(init.name)} with source=${source} cannot have parents`
      );
    }
    if (source === "derived" && rule_id == null) {
      throw new Error(
        `Fact ${JSON.stringify(init.name)} with source=derived must have a rule_id`
      );
    }
    if (source === "model" && rule_id == null) {
      throw new Error(
        `Fact ${JSON.stringify(init.name)} with source=model must have a rule_id (the model_id)`
      );
    }
    const f = Object.freeze({
      name: init.name,
      value: init.value,
      unit: init.unit ?? null,
      source,
      parents: Object.freeze([...parents]),
      rule_id
    });
    return f;
  }
  function makeAlert(init) {
    return Object.freeze({
      rule_id: init.rule_id,
      message: init.message,
      severity: init.severity,
      because: Object.freeze([...init.because]),
      citations: Object.freeze([...init.citations]),
      override_options: Object.freeze([...init.override_options]),
      fingerprint: init.fingerprint,
      alert_kind: init.alert_kind ?? "rule",
      explain: init.explain,
      trace_json: init.trace_json
    });
  }

  // ../../../../../tmp/tmp.BCF5tIxetb/src/context.ts
  var CircularDerivationError = class extends Error {
    constructor(path) {
      super(`Circular derivation: ${path.join(" -> ")}`);
      this.path = path;
      this.name = "CircularDerivationError";
    }
    path;
  };
  var MissingDerivationError = class extends Error {
    constructor(message) {
      super(message);
      this.name = "MissingDerivationError";
    }
  };
  var MissingInputError = class extends Error {
    constructor(message) {
      super(message);
      this.name = "MissingInputError";
    }
  };
  var EvaluationContext = class {
    patient;
    medications;
    labs;
    conditions;
    _engine;
    _derivedCache = /* @__PURE__ */ new Map();
    _scoreCache = /* @__PURE__ */ new Map();
    _predictCache = /* @__PURE__ */ new Map();
    _deriveStack = [];
    _factCache = /* @__PURE__ */ new Map();
    // Set by the engine before invoking each rule body.
    _currentRule = null;
    constructor(patient, medications, labs, conditions, engine) {
      this.patient = patient;
      this.medications = [...medications];
      this.labs = [...labs];
      this.conditions = [...conditions];
      this._engine = engine;
    }
    // ---- Medication helpers ---------------------------------------------
    hasMedication(name) {
      const target = name.trim().toLowerCase();
      return this.medications.some((m) => m.name === target);
    }
    medication(name) {
      const target = name.trim().toLowerCase();
      return this.medications.find((m) => m.name === target) ?? null;
    }
    hasAnyMedication(names) {
      const targets = new Set(names.map((n) => n.trim().toLowerCase()));
      return this.medications.some((m) => targets.has(m.name));
    }
    medicationsIn(names) {
      const targets = new Set(names.map((n) => n.trim().toLowerCase()));
      return this.medications.filter((m) => targets.has(m.name));
    }
    hasCondition(name) {
      const target = name.trim().toLowerCase();
      return this.conditions.some((c) => c.name === target);
    }
    // ---- Labs ----------------------------------------------------------
    lab(name) {
      const target = name.trim().toLowerCase();
      const matches = this.labs.filter((l) => l.name === target);
      if (matches.length === 0) {
        throw new MissingInputError(`No lab named ${JSON.stringify(name)} in input`);
      }
      const withTime = matches.filter((l) => l.taken_at != null);
      const chosen = withTime.length > 0 ? withTime.reduce((a, b) => a.taken_at >= b.taken_at ? a : b) : matches[matches.length - 1];
      return fact({ name: chosen.name, value: chosen.value, unit: chosen.unit, source: "input" });
    }
    hasLab(name) {
      const target = name.trim().toLowerCase();
      return this.labs.some((l) => l.name === target);
    }
    // ---- Built-in patient facts ---------------------------------------
    fact(name) {
      const cached = this._factCache.get(name);
      if (cached) return cached;
      const built = this._buildBuiltinFact(name);
      this._factCache.set(name, built);
      return built;
    }
    _buildBuiltinFact(name) {
      const p = this.patient;
      if (name === "age_years") {
        return fact({ name: "age_years", value: Number(p.age_years), unit: "years", source: "input" });
      }
      if (name === "weight_kg") {
        if (p.weight_kg == null) throw new MissingInputError("Patient has no weight_kg");
        return fact({ name: "weight_kg", value: Number(p.weight_kg), unit: "kg", source: "input" });
      }
      if (name === "sex") {
        if (p.sex == null) throw new MissingInputError("Patient has no sex");
        return fact({ name: "sex", value: p.sex, unit: null, source: "input" });
      }
      if (name === "pregnant") {
        return fact({
          name: "pregnant",
          value: Boolean(p.attributes.pregnant ?? false),
          unit: null,
          source: "input"
        });
      }
      if (name === "on_dialysis") {
        return fact({
          name: "on_dialysis",
          value: Boolean(p.attributes.on_dialysis ?? false),
          unit: null,
          source: "input"
        });
      }
      if (name in p.attributes) {
        return fact({ name, value: p.attributes[name], unit: null, source: "input" });
      }
      throw new MissingInputError(`No built-in fact named ${JSON.stringify(name)}`);
    }
    // ---- Derivation ----------------------------------------------------
    derive(name) {
      const cached = this._derivedCache.get(name);
      if (cached) return cached;
      if (this._deriveStack.includes(name)) {
        throw new CircularDerivationError([...this._deriveStack, name]);
      }
      const derivation = this._engine.getDerivation(name);
      if (!derivation) {
        throw new MissingDerivationError(`No derivation registered for ${JSON.stringify(name)}`);
      }
      this._deriveStack.push(name);
      let value;
      try {
        value = derivation.body(this);
      } finally {
        this._deriveStack.pop();
      }
      if (value.name !== name || value.source !== "derived" || value.rule_id !== derivation.id) {
        value = fact({
          name,
          value: value.value,
          unit: value.unit,
          source: "derived",
          parents: value.parents,
          rule_id: derivation.id
        });
      }
      this._derivedCache.set(name, value);
      return value;
    }
    // ---- Score / predict (forward declarations) ----------------------
    score(name) {
      const cached = this._scoreCache.get(name);
      if (cached) return cached;
      const sc = this._engine.getScore(name);
      if (!sc) throw new Error(`No score registered with id ${JSON.stringify(name)}`);
      const result = sc.compute(this);
      this._scoreCache.set(name, result);
      return result;
    }
    predict(modelName) {
      const cached = this._predictCache.get(modelName);
      if (cached) return cached;
      const m = this._engine.getModel(modelName);
      if (!m) throw new Error(`No model registered with id ${JSON.stringify(modelName)}`);
      const f = m.predict(this);
      this._predictCache.set(modelName, f);
      return f;
    }
    // ---- Internal cache snapshots (used by Engine.evaluate) ----------
    _derivedSnapshot() {
      return new Map(this._derivedCache);
    }
    _scoreSnapshot() {
      return new Map(this._scoreCache);
    }
    _predictSnapshot() {
      return new Map(this._predictCache);
    }
    // ---- Alert construction ------------------------------------------
    alert(init) {
      const rule = this._currentRule;
      if (!rule) {
        throw new Error("ctx.alert() called outside a rule body");
      }
      const sev = init.severity ?? rule.severity;
      const because = [...init.because];
      const fp = fingerprint(rule.id, because);
      const citations = rule.citations;
      const overrides = rule.overrides;
      const alert = makeAlert({
        rule_id: rule.id,
        message: init.message,
        severity: sev,
        because,
        citations,
        override_options: overrides,
        fingerprint: fp,
        alert_kind: rule.alert_kind,
        explain: () => explainAlert(alert),
        trace_json: () => traceJson(alert)
      });
      return alert;
    }
  };

  // ../../../../../tmp/tmp.BCF5tIxetb/src/engine.ts
  function defineRule(spec) {
    return {
      id: spec.id,
      severity: spec.severity,
      citations: [...spec.citations],
      overrides: [...spec.overrides ?? []],
      description: spec.description ?? "",
      alert_kind: spec.alert_kind ?? "rule",
      body: spec.evaluate
    };
  }
  var Engine = class {
    _rules = [];
    _ruleIds = /* @__PURE__ */ new Set();
    _derivations = /* @__PURE__ */ new Map();
    _scores = /* @__PURE__ */ new Map();
    _models = /* @__PURE__ */ new Map();
    register(defn) {
      if ("severity" in defn) {
        const r = defn;
        if (this._ruleIds.has(r.id)) {
          throw new Error(`Rule ${JSON.stringify(r.id)} already registered`);
        }
        this._rules.push(r);
        this._ruleIds.add(r.id);
      } else {
        const d = defn;
        if (this._derivations.has(d.id)) {
          throw new Error(`Derivation ${JSON.stringify(d.id)} already registered`);
        }
        this._derivations.set(d.id, d);
      }
      return this;
    }
    registerAll(defs) {
      for (const d of defs) this.register(d);
      return this;
    }
    registerScore(score) {
      if (this._scores.has(score.id)) {
        throw new Error(`Score ${JSON.stringify(score.id)} already registered`);
      }
      this._scores.set(score.id, score);
      const ruleDef = score.asRule();
      if (!this._ruleIds.has(ruleDef.id)) {
        this._rules.push(ruleDef);
        this._ruleIds.add(ruleDef.id);
      }
      return this;
    }
    registerModel(model) {
      if (this._models.has(model.id)) {
        throw new Error(`Model ${JSON.stringify(model.id)} already registered`);
      }
      this._models.set(model.id, model);
      const ruleDef = model.asRule();
      if (!this._ruleIds.has(ruleDef.id)) {
        this._rules.push(ruleDef);
        this._ruleIds.add(ruleDef.id);
      }
      return this;
    }
    getDerivation(id) {
      return this._derivations.get(id);
    }
    getScore(id) {
      return this._scores.get(id);
    }
    getModel(id) {
      return this._models.get(id);
    }
    rules() {
      return [...this._rules];
    }
    evaluate(input) {
      const ctx = new EvaluationContext(
        input.patient,
        [...input.medications ?? []],
        [...input.labs ?? []],
        [...input.conditions ?? []],
        this
      );
      const alerts = [];
      const start = performance.now();
      for (const rule of this._rules) {
        ctx._currentRule = rule;
        let emitted = null;
        try {
          emitted = rule.body(ctx);
        } catch (err) {
          if (err instanceof MissingInputError) {
            emitted = null;
          } else {
            throw err;
          }
        } finally {
          ctx._currentRule = null;
        }
        if (emitted != null) alerts.push(emitted);
      }
      const elapsed_ms = performance.now() - start;
      return {
        alerts,
        facts: ctx._derivedSnapshot(),
        scores: ctx._scoreSnapshot(),
        predictions: ctx._predictSnapshot(),
        elapsed_ms
      };
    }
  };
  return __toCommonJS(export_exports);
})();
