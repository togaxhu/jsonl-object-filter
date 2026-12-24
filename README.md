# jsonl-object-filter

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/togaxhu/jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/togaxhu/jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**JSONL object filter (Node 22)** — writes the lines of a JSON Lines file
that are JSON objects, unchanged and in order, dropping arrays, scalars,
malformed JSON and blank lines. Lines end at LF only, so a CR stays part of
its line and is written back with it; every passing line gets exactly one
LF. A quick `{ … }` shape check skips most non-objects before `JSON.parse`
decides, and an iterative RFC 8259 validator covers lines so deeply nested
that `JSON.parse` itself overflows. Kept lines are compacted in place in
the input buffer.

Reads `/input/<id>.in`, writes `/output/<id>.out`. All four public examples
(including the 2 MB practice file and the corners file) match byte for byte.
