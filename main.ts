// JSONL object filter: keep lines that are exactly one JSON object,
// byte for byte, in order. Lines end at LF only; a CR is part of its line,
// and a passing line is written with its bytes plus one LF.
const fs = require('node:fs');
const path = require('node:path');

// Iterative RFC 8259 validator, used only when JSON.parse itself fails
// with a stack overflow on a deeply nested (but valid) line.
function validJsonObject(s) {
  let i = 0;
  const n = s.length;
  const ws = () => { while (i < n && (s[i] === ' ' || s[i] === '\t' || s[i] === '\r' || s[i] === '\n')) i++; };
  function str() {
    if (s[i] !== '"') return false;
    i++;
    while (i < n) {
      const c = s[i++];
      if (c === '"') return true;
      if (c === '\\') {
        if (i >= n) return false;
        const e = s[i++];
        if ('"\\/bfnrt'.includes(e)) continue;
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(s.slice(i, i + 4))) return false;
          i += 4;
          continue;
        }
        return false;
      }
      if (c < ' ') return false;
    }
    return false;
  }
  function num() {
    const m = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(s.slice(i));
    if (!m) return false;
    i += m[0].length;
    return true;
  }
  // Explicit stack of containers: '{' expects key-or-end, 'k' expects colon
  // then value, 'v' (in object) / 'a' (in array) expect comma-or-end.
  const stack = [];
  let needValue = true;
  let topObject = false;
  ws();
  if (s[i] !== '{') return false;
  for (;;) {
    if (needValue) {
      ws();
      const c = s[i];
      if (c === '{') {
        if (stack.length === 0) topObject = true;
        stack.push('{');
        i++;
        ws();
        if (s[i] === '}') { i++; stack.pop(); needValue = false; }
        else {
          ws();
          if (!str()) return false;
          ws();
          if (s[i] !== ':') return false;
          i++;
          stack[stack.length - 1] = 'v';
          needValue = true;
        }
      } else if (c === '[') {
        stack.push('a');
        i++;
        ws();
        if (s[i] === ']') { i++; stack.pop(); needValue = false; }
        else needValue = true;
      } else if (c === '"') {
        if (!str()) return false;
        needValue = false;
      } else if (c === 't' && s.startsWith('true', i)) { i += 4; needValue = false; }
      else if (c === 'f' && s.startsWith('false', i)) { i += 5; needValue = false; }
      else if (c === 'n' && s.startsWith('null', i)) { i += 4; needValue = false; }
      else if (c === '-' || (c >= '0' && c <= '9')) {
        if (!num()) return false;
        needValue = false;
      } else return false;
    } else {
      if (stack.length === 0) {
        ws();
        return topObject && i === n;
      }
      ws();
      const top = stack[stack.length - 1];
      if (s[i] === ',') {
        i++;
        if (top === 'v') {
          ws();
          if (!str()) return false;
          ws();
          if (s[i] !== ':') return false;
          i++;
        }
        needValue = true;
      } else if ((top === 'v' && s[i] === '}') || (top === 'a' && s[i] === ']')) {
        i++;
        stack.pop();
        needValue = false;
      } else return false;
    }
  }
}

const inDir = process.env.INPUT_DIR || '/input';
const outDir = process.env.OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir).find((f) => f.endsWith('.in'));
const raw = fs.readFileSync(path.join(inDir, name));
const buf = Buffer.alloc(raw.length + 1); // +1: a last line with no LF gains one
raw.copy(buf);
const len = raw.length;
let o = 0; // write cursor; kept lines are compacted in place (o <= start)
let start = 0;
function consider(end) {
  let a = start;
  let b = end;
  while (a < b && (buf[a] === 32 || buf[a] === 9 || buf[a] === 13)) a++;
  while (b > a && (buf[b - 1] === 32 || buf[b - 1] === 9 || buf[b - 1] === 13)) b--;
  if (a >= b || buf[a] !== 123 || buf[b - 1] !== 125) return; // must look like { ... }
  const text = buf.toString('utf8', start, end);
  let ok = false;
  try {
    const v = JSON.parse(text);
    ok = v !== null && typeof v === 'object' && !Array.isArray(v);
  } catch (err) {
    if (err instanceof RangeError) ok = validJsonObject(text);
  }
  if (ok) {
    buf.copyWithin(o, start, end);
    o += end - start;
    buf[o++] = 10;
  }
}
for (let i = 0; i < len; i++) {
  if (buf[i] === 10) {
    consider(i);
    start = i + 1;
  }
}
if (start < len) consider(len);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, name.slice(0, -3) + '.out'), buf.subarray(0, o));
