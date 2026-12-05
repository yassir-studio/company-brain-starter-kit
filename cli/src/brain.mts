#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { TextDecoder } from 'node:util';
type Obj = Record<string, any>;
type Entry = {
    path: string;
    sha256: string;
    size: number;
};
type Unit = {
    relative: string;
    abs: string;
    kind: string;
    meta: Obj;
    files: Entry[];
    digest: string;
    receipt?: Obj;
    receiptPath?: string;
};
type Finding = {
    code: string;
    path: string;
    message: string;
};
type Report = {
    brain: Obj | null;
    units: Unit[];
    errors: Finding[];
    warnings: Finding[];
    today: string;
};
export const KIT_VERSION = '1.0.0';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCHEMAS = fs.existsSync(path.join(HERE, 'schemas')) ? path.join(HERE, 'schemas') : path.resolve(HERE, '../../schemas');
const MAX_FILE = 256 * 1024, MAX_TOTAL = 20 * 1024 * 1024, MAX_FILES = 1000, MAX_SKILL_FILES = 50, MAX_SKILL_BYTES = 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HASH = /^[a-f0-9]{64}$/;
const CLASS = ['public', 'internal', 'confidential', 'restricted'];
const now = () => new Date().toISOString();
const utcDay = () => now().slice(0, 10);
const sha = (b: Buffer | string) => crypto.createHash('sha256').update(b).digest('hex');
const sort = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
const own = (o: Obj, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (o: any): o is Obj => o !== null && typeof o === 'object' && !Array.isArray(o);
function fail(s: string): never { throw new Error(s); }
function safeRelative(p: string): string {
    if (typeof p !== 'string' || p.length === 0 || p.length > 300 || !p.split('/').every(s => /^[A-Za-z0-9._-]+$/.test(s) && s !== '.' && s !== '..' && !s.endsWith('.') && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s)))
        fail(`Unsafe portable path: ${p}`);
    return p;
}
function statMaybe(p: string) { try {
    return fs.lstatSync(p);
}
catch (e: any) {
    if (e.code === 'ENOENT')
        return null;
    throw e;
} }
// Reject symlink components including the chosen root. A hostile concurrent local writer is outside this CLI's trust boundary.
function checkAbsolute(p: string): string {
    const abs = path.resolve(p), parsed = path.parse(abs);
    let cur = parsed.root;
    for (const s of abs.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
        cur = path.join(cur, s);
        const st = statMaybe(cur);
        if (st?.isSymbolicLink())
            fail(`Symbolic link rejected: ${cur}`);
    }
    return abs;
}
function at(root: string, relative: string) { safeRelative(relative); return checkAbsolute(path.join(root, ...relative.split('/'))); }
function ensureDir(p: string) { checkAbsolute(p); fs.mkdirSync(p, { recursive: true, mode: 0o700 }); if (!fs.lstatSync(p).isDirectory())
    fail(`Expected directory: ${p}`); }
function readBytes(p: string, limit = MAX_FILE): Buffer { checkAbsolute(p); const st = fs.lstatSync(p); if (!st.isFile() || st.nlink !== 1 || st.size > limit)
    fail(`Expected bounded regular file (no hard links): ${p}`); const b = fs.readFileSync(p); if (b.length > limit)
    fail(`File exceeds byte limit: ${p}`); return b; }
function utf8(b: Buffer, label: string) { const s = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(b); if (s.startsWith('\uFEFF') || /[\x00-\x08\x0b-\x1f\x7f]/.test(s))
    fail(`Use UTF-8 without BOM, NUL or CR, with LF line endings: ${label}`); return s; }
const readText = (p: string) => utf8(readBytes(p), p);
function writeNew(p: string, body: string | Buffer) { checkAbsolute(p); ensureDir(path.dirname(p)); fs.writeFileSync(p, body, { flag: 'wx', mode: 0o600 }); }
function replace(p: string, body: string | Buffer) { checkAbsolute(p); const st = statMaybe(p); if (st && (!st.isFile() || st.nlink !== 1))
    fail(`Unsafe output: ${p}`); ensureDir(path.dirname(p)); const tmp = path.join(path.dirname(p), `.brain-${crypto.randomUUID()}.tmp`); writeNew(tmp, body); try {
    fs.renameSync(tmp, p);
}
finally {
    if (statMaybe(tmp))
        fs.unlinkSync(tmp);
} }
const json = (x: any) => JSON.stringify(x, null, 2) + '\n';
// A strict, duplicate-key-rejecting JSON parser for metadata. JSON-compatible YAML is parsed below.
export function parseJson(s: string): any {
    let i = 0, nodes = 0;
    const ws = () => { while (/\s/.test(s[i] ?? '') && i < s.length)
        i++; };
    const str = () => { const start = i++; let closed = false; while (i < s.length) {
        let c = s[i++];
        if (c === '\\') {
            i++;
            continue;
        }
        if (c === '"') {
            closed = true;
            break;
        }
    } if (!closed)
        fail('Unterminated JSON string'); return JSON.parse(s.slice(start, i)) as string; };
    function value(depth: number): any {
        if (++nodes > 50000 || depth > 30)
            fail('JSON complexity limit');
        ws();
        const c = s[i];
        if (c === '"')
            return str();
        if (c === '{') {
            i++;
            const obj = Object.create(null);
            ws();
            if (s[i] === '}') {
                i++;
                return obj;
            }
            while (true) {
                ws();
                if (s[i] !== '"')
                    fail('Expected JSON key');
                const k = str();
                if (['__proto__', 'prototype', 'constructor'].includes(k) || own(obj, k))
                    fail(`Unsafe or duplicate JSON key: ${k}`);
                ws();
                if (s[i++] !== ':')
                    fail('Expected colon');
                obj[k] = value(depth + 1);
                ws();
                const sep = s[i++];
                if (sep === '}')
                    return obj;
                if (sep !== ',')
                    fail('Expected comma or brace');
            }
        }
        if (c === '[') {
            i++;
            const a: any[] = [];
            ws();
            if (s[i] === ']') {
                i++;
                return a;
            }
            while (true) {
                a.push(value(depth + 1));
                ws();
                const sep = s[i++];
                if (sep === ']')
                    return a;
                if (sep !== ',')
                    fail('Expected comma or bracket');
            }
        }
        const m = /^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(s.slice(i));
        if (!m)
            fail(`Invalid JSON at offset ${i}`);
        i += m![0].length;
        const v = JSON.parse(m![0]);
        if (typeof v === 'number' && !Number.isFinite(v))
            fail('Non-finite number');
        return v;
    }
    const v = value(0);
    ws();
    if (i !== s.length)
        fail('Trailing JSON data');
    return v;
}
export function parseYaml(s: string): Obj {
    const o: Obj = Object.create(null);
    for (const [i, line] of s.split('\n').entries()) {
        if (!line.trim() || line.startsWith('#'))
            continue;
        const m = /^([a-z][a-z0-9_-]*): (.+)$/.exec(line);
        if (!m)
            fail(`Metadata line ${i + 1}: expected key: JSON value on one line`);
        const [, k, v] = m!;
        if (['__proto__', 'prototype', 'constructor'].includes(k) || own(o, k))
            fail(`Duplicate or unsafe metadata key: ${k}`);
        try {
            o[k] = parseJson(v);
        }
        catch (e) {
            fail(`Metadata ${k}: ${String(e)}; quote text using JSON double quotes`);
        }
    }
    return o;
}
export function yaml(o: Obj): string { return Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n') + '\n'; }
export function markdown(o: Obj, body: string) { return `---\n${yaml(o)}---\n\n${body.trim()}\n`; }
function front(s: string) { const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(s); if (!m)
    fail('Expected YAML frontmatter delimited by ---'); if (!m![2].trim())
    fail('Record body is empty'); return { meta: parseYaml(m![1]), body: m![2] }; }
function readJson(p: string, limit = MAX_FILE) { return parseJson(utf8(readBytes(p, limit), p)); }
function validDate(s: string) { if (!/^\d{4}-\d\d-\d\d$/.test(s))
    return false; const t = Date.parse(s + 'T00:00:00Z'); return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === s; }
function validTime(s: string) { return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s) && validDate(s.slice(0, 10)) && Number.isFinite(Date.parse(s)) && Number(s.slice(11, 13)) < 24 && Number(s.slice(14, 16)) < 60 && Number(s.slice(17, 19)) < 60; }
// Implements the exact JSON Schema keyword subset emitted by schemas/*.schema.json; unknown assertions fail closed.
const keywords = new Set(['$schema', 'title', 'description', 'type', 'properties', 'required', 'additionalProperties', 'items', 'minItems', 'maxItems', 'minLength', 'maxLength', 'pattern', 'enum', 'const', 'format', 'minimum', 'maximum']);
export function schemaErrors(s: Obj, v: any, loc = '$'): string[] {
    const errors: string[] = [];
    const err = (m: string) => errors.push(`${loc}: ${m}`);
    for (const k of Object.keys(s))
        if (!keywords.has(k))
            err(`Unsupported schema keyword ${k}`);
    if (own(s, 'const') && v !== s.const)
        err(`expected ${JSON.stringify(s.const)}`);
    if (s.enum && !s.enum.includes(v))
        err(`expected one of ${s.enum.join(', ')}`);
    const matches = (t: string) => t === 'object' ? plain(v) : t === 'array' ? Array.isArray(v) : t === 'integer' ? Number.isSafeInteger(v) : t === 'null' ? v === null : typeof v === t;
    if (s.type && !(Array.isArray(s.type) ? s.type : [s.type]).some(matches)) {
        err(`expected type ${s.type}`);
        return errors;
    }
    if (plain(v) && s.properties) {
        for (const k of s.required ?? [])
            if (!own(v, k))
                err(`missing ${k}`);
        for (const k of Object.keys(v)) {
            if (own(s.properties, k))
                errors.push(...schemaErrors(s.properties[k], v[k], `${loc}.${k}`));
            else if (s.additionalProperties === false)
                err(`unexpected key ${k}`);
        }
    }
    if (Array.isArray(v)) {
        if (s.minItems !== undefined && v.length < s.minItems)
            err(`requires at least ${s.minItems} items`);
        if (s.maxItems !== undefined && v.length > s.maxItems)
            err(`allows at most ${s.maxItems} items`);
        if (s.items)
            for (const [i, item] of v.entries())
                errors.push(...schemaErrors(s.items, item, `${loc}[${i}]`));
    }
    if (typeof v === 'string') {
        const n = [...v].length;
        if (s.minLength !== undefined && (n < s.minLength || !v.trim()))
            err('empty or too short');
        if (s.maxLength !== undefined && n > s.maxLength)
            err('too long');
        if (s.pattern && !new RegExp(s.pattern).test(v))
            err('invalid pattern');
        if (s.format === 'date' && !validDate(v))
            err('invalid date');
        if (s.format === 'date-time' && !validTime(v))
            err('expected UTC timestamp');
        if (s.format && !['date', 'date-time'].includes(s.format))
            err('unsupported format');
    }
    if (typeof v === 'number') {
        if (s.minimum !== undefined && v < s.minimum)
            err('below minimum');
        if (s.maximum !== undefined && v > s.maximum)
            err('above maximum');
    }
    return errors;
}
const cache = new Map<string, Obj>();
function schema(name: string) { if (!cache.has(name))
    cache.set(name, readJson(path.join(SCHEMAS, `${name}.schema.json`))); return cache.get(name)!; }
function requireSchema(name: string, v: any) { const es = schemaErrors(schema(name), v); if (es.length)
    fail(`${name} schema: ${es.join('; ')}`); }
function walk(root: string, relative = '', maxFiles = MAX_FILES, maxBytes = MAX_TOTAL): string[] {
    const out: string[] = [];
    const base = relative ? at(root, relative) : checkAbsolute(root);
    if (!statMaybe(base))
        return out;
    if (!fs.lstatSync(base).isDirectory())
        fail(`Expected directory ${base}`);
    let count = 0, bytes = 0;
    const folded = new Set<string>();
    function visit(dir: string, rel: string, depth: number) { if (depth > 20)
        fail('Directory nesting limit'); for (const name of fs.readdirSync(dir).sort(sort)) {
        const rp = rel ? `${rel}/${name}` : name;
        safeRelative(rp);
        if (folded.has(rp.toLowerCase()))
            fail(`Case collision: ${rp}`);
        folded.add(rp.toLowerCase());
        const p = at(root, rp), st = fs.lstatSync(p);
        if (++count > maxFiles * 3)
            fail('Directory entry limit');
        if (st.isDirectory())
            visit(p, rp, depth + 1);
        else if (st.isFile() && st.nlink === 1) {
            if (st.size > (rp === 'manifest.json' ? 2 * 1024 * 1024 : MAX_FILE))
                fail(`File exceeds limit: ${rp}`);
            bytes += st.size;
            if (bytes > maxBytes || out.length >= maxFiles)
                fail('Workspace collection limit');
            out.push(rp);
        }
        else
            fail(`Unsafe file type: ${rp}`);
    } }
    visit(base, relative, 0);
    return out;
}
function entry(p: string, relative: string): Entry { const b = readBytes(p); return { path: relative, sha256: sha(b), size: b.length }; }
function digestFiles(entries: Entry[]) { return sha(JSON.stringify([...entries].sort((a, b) => sort(a.path, b.path)).map(e => [e.path, e.sha256, e.size]))); }
function potentialSecret(s: string) { return /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bA(?:K|S)IA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{20,}\b|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b|\b(?:bearer\s+|ghp_|github_pat_|sk-proj-|sk-live-|xox[baprs]-)[A-Za-z0-9_.-]{12,}|\b(?:api[_-]?key|password|client[_-]?secret|access[_-]?token|refresh[_-]?token)\s*[:=]\s*["']?[A-Za-z0-9_./+@=-]{12,}/i.test(s); }
function decoded(s: string) { let out = s; for (let i = 0; i < 3; i++) { try { const next = decodeURIComponent(out); if (next === out)
        break; out = next; }
    catch { break; } } return out; }
const SAFE_URL_PARAMS = new Set(['anchor', 'doc', 'document', 'id', 'lang', 'locale', 'page', 'section', 'tab', 'version', 'view']);
function paramName(s: string) { return decoded(s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function validateUrl(raw: string) { let u: URL; try { u = new URL(raw); }
    catch { fail('Unsafe portable URL; use an opaque local locator'); }
    if (!['http:', 'https:'].includes(u!.protocol) || u!.username || u!.password)
        fail('Unsafe portable URL; use a non-credential-bearing reference');
    for (const [name, value] of u!.searchParams) {
        const n = paramName(name), v = decoded(value);
        if (!SAFE_URL_PARAMS.has(n) || potentialSecret(v))
            fail('Unsafe portable URL parameter; use an opaque local locator');
    }
    const fragment = decoded(u!.hash.slice(1));
    if (potentialSecret(fragment) || /[?&=]/.test(fragment)) {
        const params = new URLSearchParams(fragment.replace(/^\?/, ''));
        if ([...params].some(([name, value]) => !SAFE_URL_PARAMS.has(paramName(name)) || potentialSecret(decoded(value))))
            fail('Unsafe portable URL fragment; use an opaque local locator');
    }
}
function validatePortableText(s: string) { const matches = s.match(/https?:\/\/[^\s<>"'`]+/gi) ?? []; for (const match of matches)
    validateUrl(match.replace(/[),.;\]}]+$/, '')); }
function safeContent(p: string) { const b = readBytes(p); const s = utf8(b, p); if (potentialSecret(s))
    fail(`Possible credential pattern in ${p}; inspect locally`); validatePortableText(s); return s; }
function targetKind(rel: string) { safeRelative(rel); if (rel === 'guidance.md')
    return 'guidance'; if (/^knowledge\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(rel))
    return 'knowledge'; if (/^memory\/(decisions|observations|lessons)\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(rel))
    return 'memory'; if (/^sources\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(rel))
    return 'source'; if (/^skills\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rel))
    return 'skill'; return fail(`Unsupported canonical record path: ${rel}`); }
export function unitFrom(abs: string, rel: string): Unit {
    const kind = targetKind(rel);
    checkAbsolute(abs);
    let meta: Obj, files: Entry[];
    if (kind === 'skill') {
        const paths = walk(abs, '', MAX_SKILL_FILES, MAX_SKILL_BYTES);
        if (!paths.includes('SKILL.md') || !paths.includes('skill.json'))
            fail(`Skill requires SKILL.md and skill.json: ${rel}`);
        for (const p of paths) {
            if (p !== 'SKILL.md' && p !== 'skill.json' && !/^(references|assets)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(md|txt|json|csv|yaml|yml)$/.test(p))
                fail(`Unsupported Skill member: ${p}`);
            safeContent(at(abs, p));
        }
        meta = readJson(at(abs, 'skill.json'));
        requireSchema(kind, meta);
        const fm = front(readText(at(abs, 'SKILL.md'))).meta;
        if (Object.keys(fm).some(k => !['name', 'description'].includes(k)) || fm.name !== meta.skill_name || fm.name !== rel.split('/').pop() || typeof fm.description !== 'string' || !fm.description.trim() || fm.description.length > 1024)
            fail('Skill name, description or package metadata mismatch');
        files = paths.map(p => entry(at(abs, p), p));
    }
    else {
        meta = front(safeContent(abs)).meta;
        requireSchema(kind, meta);
        files = [entry(abs, 'record')];
        if (kind === 'memory' && ({ decision: 'decisions', observation: 'observations', lesson: 'lessons' } as Obj)[meta.memory_type] !== rel.split('/')[1])
            fail('Memory type does not match its directory');
    }
    if (meta.effective_from && meta.effective_until && meta.effective_from >= meta.effective_until)
        fail('Effective interval must have positive length; end date is exclusive');
    if (kind === 'memory' && meta.occurred_at > meta.recorded_at.slice(0, 10))
        fail('Memory occurred_at follows recorded_at');
    if (kind === 'source' && meta.source_modified_at && meta.source_modified_at > meta.captured_at)
        fail('Source modified time follows capture');
    if (kind === 'source')
        validatePortableText(meta.origin.reference);
    if (kind === 'guidance' && (meta.lifecycle !== 'active' || !['public', 'internal'].includes(meta.classification)))
        fail('Global guidance must be active and public/internal; put sensitive instructions in isolated workspaces');
    return { relative: rel, abs, kind, meta, files, digest: digestFiles(files) };
}
function receiptName(u: Unit) { return `${u.meta.id}-r${u.meta.revision}.json`; }
function attachReceipt(u: Unit, receipts: string) { const name = receiptName(u); const p = at(receipts, name); const r = readJson(p); requireSchema('review', r); if (r.record_id !== u.meta.id || r.revision !== u.meta.revision || r.digest !== u.digest)
    fail('Review receipt does not match record ID, revision and exact digest'); u.receipt = r; u.receiptPath = p; }
function listUnits(brainDir: string): Unit[] {
    const entries = walk(brainDir);
    const rels = new Set<string>();
    for (const p of entries) {
        if (p.endsWith('/.gitkeep') || p === '.gitkeep') {
            if (fs.statSync(at(brainDir, p)).size !== 0)
                fail('Nonempty .gitkeep');
            continue;
        }
        if (['brain.yaml', 'index.md'].includes(p))
            continue;
        const rel = p.startsWith('skills/') ? p.split('/').slice(0, 2).join('/') : p;
        rels.add(rel);
    }
    const folded = new Set<string>();
    const units: Unit[] = [];
    for (const p of [...rels].sort(sort)) {
        if (folded.has(p.toLowerCase()))
            fail(`Case collision: ${p}`);
        folded.add(p.toLowerCase());
        units.push(unitFrom(at(brainDir, p), p));
    }
    return units;
}
function checkRelations(units: Unit[]): Finding[] {
    const es: Finding[] = [];
    const add = (u: Unit, message: string, code = 'reference') => es.push({ code, path: u.relative, message });
    const ids = new Map<string, Unit>();
    for (const u of units) {
        if (ids.has(u.meta.id))
            add(u, 'Duplicate stable ID', 'duplicate-id');
        else
            ids.set(u.meta.id, u);
    }
    for (const u of units) {
        const m = u.meta;
        const keys = new Set<string>();
        for (const r of m.source_refs) {
            if (keys.has(r.key))
                add(u, `Duplicate source key ${r.key}`);
            keys.add(r.key);
            if (ids.get(r.source_id)?.kind !== 'source')
                add(u, `Missing source record ${r.source_id}`);
            if (r.source_id === m.id)
                add(u, 'Self source reference');
        }
        const seen = new Set<string>();
        for (const e of m.relationships) {
            const k = e.type + ':' + e.target_id;
            if (seen.has(k))
                add(u, `Duplicate relationship ${k}`);
            seen.add(k);
            if (e.target_id === m.id)
                add(u, 'Self relationship');
            const target = ids.get(e.target_id);
            if (!target)
                add(u, `Missing relationship target ${e.target_id}`);
            else if (e.type === 'supersedes' && target.kind !== u.kind)
                add(u, 'Supersession must connect the same record type');
        }
        if (u.kind === 'skill') {
            const s = new Set<string>();
            for (const id of m.required_context) {
                if (s.has(id))
                    add(u, `Duplicate required context ${id}`);
                s.add(id);
                if (!ids.has(id) || ids.get(id)?.kind === 'skill' || id === m.id)
                    add(u, `Invalid required context ${id}`);
            }
        }
    }
    const done = new Set<string>(), stack = new Set<string>();
    function dfs(id: string) { if (stack.has(id)) {
        const u = ids.get(id);
        if (u)
            add(u, 'Supersession cycle', 'supersession-cycle');
        return;
    } if (done.has(id))
        return; stack.add(id); for (const e of ids.get(id)?.meta.relationships ?? [])
        if (e.type === 'supersedes')
            dfs(e.target_id); stack.delete(id); done.add(id); }
    for (const id of ids.keys())
        dfs(id);
    return es;
}
function eligible(u: Unit, day: string) { return !!u.receipt && u.meta.lifecycle === 'active' && (!u.meta.effective_from || u.meta.effective_from <= day) && (!u.meta.effective_until || day < u.meta.effective_until) && (u.kind !== 'memory' || u.meta.occurred_at <= day); }
function currentContext(u: Unit, day: string, units: Unit[]) { return eligible(u, day) && !units.some(n => eligible(n, day) && n.meta.relationships.some((e: Obj) => e.type === 'supersedes' && e.target_id === u.meta.id)); }
export function inspect(root: string, day = utcDay(), isExport = false): Report {
    const errors: Finding[] = [], warnings: Finding[] = [];
    const add = (code: string, p: string, message: string, w = false) => (w ? warnings : errors).push({ code, path: p, message });
    if (!validDate(day))
        fail('Invalid --as-of date');
    const brainDir = isExport ? root : at(root, 'brain');
    const receipts = at(root, 'review/receipts');
    let brain: Obj | null = null;
    let units: Unit[] = [];
    try {
        brain = parseYaml(safeContent(at(brainDir, 'brain.yaml')));
        requireSchema('brain', brain);
    }
    catch (e) {
        add('brain', 'brain.yaml', String(e));
        brain = null;
    }
    try {
        if (isExport) {
            const rels = ['guidance.md', ...['knowledge', 'memory', 'sources', 'skills'].flatMap(d => walk(brainDir, d))].filter(p => statMaybe(at(brainDir, p)));
            const seen = new Set<string>();
            for (const p of rels) {
                const r = p.startsWith('skills/') ? p.split('/').slice(0, 2).join('/') : p;
                if (!seen.has(r)) {
                    seen.add(r);
                    units.push(unitFrom(at(brainDir, r), r));
                }
            }
        }
        else
            units = listUnits(brainDir);
    }
    catch (e) {
        add('collection', 'brain', String(e));
    }
    const memberCount = units.reduce((s, u) => s + u.files.length, 0), byteCount = units.reduce((s, u) => s + u.files.reduce((a, e) => a + e.size, 0), 0);
    if (memberCount > MAX_FILES || byteCount > MAX_TOTAL)
        add('limit', 'brain', 'Collection exceeds size or member limit');
    for (const u of units) {
        try {
            attachReceipt(u, receipts);
        }
        catch (e) {
            add('review', u.relative, String(e));
        }
    }
    for (const u of units) {
        const m = u.meta;
        if (m.review_after && m.review_after <= day && currentContext(u, day, units))
            add('freshness', u.relative, 'Review date reached', true);
        if (m.retention_review_after && m.retention_review_after <= day)
            add('retention', u.relative, 'Retention review due', true);
    }
    errors.push(...checkRelations(units));
    if (!units.some(u => u.kind === 'guidance' && currentContext(u, day, units)))
        add('guidance', 'guidance.md', 'Approved current guidance required before activation', brain?.lifecycle !== 'active');
    if (brain?.lifecycle === 'active' && !units.some(u => u.kind === 'knowledge' && currentContext(u, day, units)))
        add('activation', 'knowledge', 'Active Brain requires current reviewed Knowledge');
    return { brain, units, errors, warnings, today: day };
}
function requireClean(r: Report) { if (r.errors.length)
    fail(`Validation blocked: ${r.errors.map(e => `${e.path}: ${e.message}`).join(' | ')}`); }
function reportDetailed(r: Report) { return { schema_version: '1.0', kit_version: KIT_VERSION, as_of: r.today, brain_id: r.brain?.id ?? null, brain_lifecycle: r.brain?.lifecycle ?? null, counts: { records: r.units.length, approved: r.units.filter(u => u.receipt).length, current: r.units.filter(u => currentContext(u, r.today, r.units)).length, errors: r.errors.length, warnings: r.warnings.length }, errors: r.errors, warnings: r.warnings, records: r.units.map(u => ({ id: u.meta.id, type: u.kind, path: u.relative, revision: u.meta.revision, approved: !!u.receipt, digest: u.digest, current: currentContext(u, r.today, r.units) })) }; }
function reportSafe(r: Report) { return { schema_version: '1.0', kit_version: KIT_VERSION, as_of: r.today, counts: { records: r.units.length, approved: r.units.filter(u => u.receipt).length, current: r.units.filter(u => currentContext(u, r.today, r.units)).length, errors: r.errors.length, warnings: r.warnings.length }, error_categories: [...new Set(r.errors.map(x => x.code))].sort(), warning_categories: [...new Set(r.warnings.map(x => x.code))].sort(), notice: 'Share-safe structural summary; detailed local diagnostics may contain private paths, identifiers and metadata.' }; }
function warnStorage(root: string) { if (process.platform === 'win32') {
    console.error('Company Brain storage notice: verify Windows ACLs, sync, backup and AI-client access before adding private data.');
    return;
} const mode = fs.statSync(root).mode & 0o777; if (mode & 0o077)
    console.error('Company Brain storage warning: the existing workspace directory permits group or other access; review host permissions before adding private data.'); }
function init(root: string, opts: Obj) {
    checkAbsolute(root);
    if (!statMaybe(root))
        ensureDir(root);
    if (statMaybe(at(root, 'brain/brain.yaml')))
        fail('Brain already initialized');
    const name = required(opts, 'name'), owner = required(opts, 'owner'), purpose = required(opts, 'purpose'), use = required(opts, 'use-case');
    const brain = { schema_version: '1.0', id: crypto.randomUUID(), name: `${name} Company Brain`, brain_type: 'company', purpose, language: opts.language ?? 'en', company: { name, ...(opts.industry ? { industry: opts.industry } : {}) }, owner, lifecycle: 'draft', created_at: now(), first_use_case: use };
    requireSchema('brain', brain);
    for (const d of ['brain/knowledge/company', 'brain/skills', 'brain/memory/decisions', 'brain/memory/observations', 'brain/memory/lessons', 'brain/sources', 'review/drafts', 'review/proposals', 'review/receipts', 'review/history', 'evaluations/scenarios', 'evaluations/results', 'exports', 'outputs', 'reports'])
        ensureDir(at(root, d));
    writeNew(at(root, 'brain/brain.yaml'), yaml(brain));
    warnStorage(root);
    return brain;
}
function copyUnit(u: Unit, dest: string) { if (u.kind === 'skill') {
    ensureDir(dest);
    for (const f of u.files)
        writeNew(at(dest, f.path), readBytes(at(u.abs, f.path)));
}
else
    writeNew(dest, readBytes(u.abs)); }
function loadProposal(root: string, id: string) { if (!UUID.test(id))
    fail('Invalid proposal ID'); const dir = at(root, `review/proposals/${id}`); const p = readJson(at(dir, 'proposal.json')); requireSchema('proposal', p); if (p.id !== id || p.target !== safeRelative(p.target) || p.kind !== targetKind(p.target) || p.base_digest !== null && !HASH.test(p.base_digest))
    fail('Invalid proposal metadata'); const u = unitFrom(at(dir, 'candidate'), p.target); if (u.meta.id !== p.record_id || u.meta.revision !== p.revision || u.digest !== p.candidate_digest)
    fail('Proposal candidate changed'); return { dir, p, u }; }
function checkCandidate(root: string, u: Unit, p: Obj) { const r = inspect(root); requireClean(r); const existing = r.units.find(v => v.relative === u.relative); if (existing) {
    if (p.base_digest !== existing.digest || existing.meta.id !== u.meta.id || u.meta.revision !== existing.meta.revision + 1)
        fail('Stale proposal or identity/revision mismatch');
}
else if (p.base_digest !== null || u.meta.revision !== 1)
    fail('New record must start at revision 1'); const others = r.units.filter(v => v.relative !== u.relative); const es = checkRelations([...others, u]); if (es.length)
    fail(es.map(e => `${e.path}: ${e.message}`).join('; ')); return existing; }
export function propose(root: string, from: string, to: string) {
    const rel = to.startsWith('brain/') ? to.slice(6) : to;
    if (!from.startsWith('review/drafts/'))
        fail('Draft must be under review/drafts/');
    const draft = unitFrom(at(root, from), rel);
    const r = inspect(root);
    requireClean(r);
    const base = r.units.find(u => u.relative === rel);
    const p = { schema_version: '1.0', id: crypto.randomUUID(), target: rel, record_id: draft.meta.id, revision: draft.meta.revision, kind: draft.kind, base_digest: base?.digest ?? null, candidate_digest: draft.digest, created_at: now() };
    requireSchema('proposal', p);
    checkCandidate(root, draft, p);
    const dir = at(root, `review/proposals/${p.id}`);
    ensureDir(dir);
    try {
        copyUnit(draft, at(dir, 'candidate'));
        writeNew(at(dir, 'proposal.json'), json(p));
        loadProposal(root, p.id);
    }
    catch (e) {
        fs.rmSync(dir, { recursive: true, force: true });
        throw e;
    }
    return p;
}
export function proposalToken(p: Obj) { return sha(JSON.stringify([p.id, p.target, p.record_id, p.revision, p.kind, p.base_digest, p.candidate_digest])); }
function showProposal(root: string, id: string) { const { p, u } = loadProposal(root, id); const base = checkCandidate(root, u, p); const render = (x: Unit | undefined) => x ? x.files.map(f => `--- ${f.path} (${f.sha256}) ---\n${readText(x.kind === 'skill' ? at(x.abs, f.path) : x.abs)}`).join('\n') : '(new record)'; return { p, review_text: `Current revision:\n${render(base)}\n\nProposed revision:\n${render(u)}\n\nTarget: ${p.target}\nBase digest: ${p.base_digest ?? 'new'}\nCandidate digest: ${p.candidate_digest}` }; }
// Called by the interactive CLI after the human types the displayed digest. Exported for deterministic unit tests.
export function approve(root: string, id: string, reviewer: string, confirmation: string) {
    const { p, u } = loadProposal(root, id);
    if (confirmation !== `APPROVE ${proposalToken(p)}`)
        fail('Approval digest mismatch');
    const previous = checkCandidate(root, u, p);
    const receipt = { schema_version: '1.0', proposal_id: id, record_id: u.meta.id, revision: u.meta.revision, digest: u.digest, reviewer, reviewed_at: now(), decision: 'approved' };
    requireSchema('review', receipt);
    const target = at(root, `brain/${p.target}`), rp = at(root, `review/receipts/${receiptName(u)}`);
    if (statMaybe(rp))
        fail('Revision receipt already exists');
    const lock = at(root, 'review/apply.lock'), temp = at(root, `review/apply-${id}`);
    if (statMaybe(temp))
        fail('Unresolved prior apply staging directory; see troubleshooting');
    writeNew(lock, json({ proposal: id, target: p.target, base_digest: p.base_digest, created_at: now() }));
    let created = false, moved = false, placed = false, receiptWritten = false, canClean = true, history: string | undefined;
    try {
        checkCandidate(root, u, p);
        ensureDir(temp);
        created = true;
        copyUnit(u, at(temp, 'candidate'));
        if (unitFrom(at(temp, 'candidate'), p.target).digest !== u.digest)
            fail('Candidate bytes changed during copy');
        writeNew(at(temp, 'receipt.json'), json(receipt));
        ensureDir(path.dirname(target));
        if (previous) {
            history = at(root, `review/history/${u.meta.id}/r${previous.meta.revision}`);
            if (statMaybe(history))
                fail('History revision already exists');
            ensureDir(path.dirname(history));
            fs.renameSync(target, history);
            moved = true;
        }
        fs.renameSync(at(temp, 'candidate'), target);
        placed = true;
        fs.renameSync(at(temp, 'receipt.json'), rp);
        receiptWritten = true;
        requireClean(inspect(root));
    }
    catch (e) {
        try {
            if (receiptWritten)
                fs.renameSync(rp, at(temp, 'receipt.json'));
            if (placed)
                fs.renameSync(target, at(temp, 'candidate'));
            if (moved && history)
                fs.renameSync(history, target);
        }
        catch (rollback) {
            canClean = false;
            fail(`Apply failed and rollback needs manual recovery: ${String(rollback)}. Preserve staging and lock.`);
        }
        throw e;
    }
    finally {
        if (canClean) {
            if (created && statMaybe(temp))
                fs.rmSync(temp, { recursive: true, force: true });
            fs.unlinkSync(lock);
        }
    }
    return receipt;
}
function indexText(r: Report, domain?: string, includeConfidential = false) {
    const permitted = (u: Unit) => currentContext(u, r.today, r.units) && (CLASS.indexOf(u.meta.classification) <= (includeConfidential ? 2 : 1));
    const candidates = r.units.filter(u => permitted(u) && (!domain || u.meta.domain === domain || u.meta.domain === 'company' || u.kind === 'guidance'));
    const ids = new Set(candidates.map(u => u.meta.id));
    let change = true;
    while (change) {
        change = false;
        for (const u of r.units.filter(u => ids.has(u.meta.id)))
            for (const id of [...(u.meta.required_context ?? []), ...u.meta.relationships.filter((e: Obj) => e.type === 'depends_on').map((e: Obj) => e.target_id), ...u.meta.source_refs.map((s: Obj) => s.source_id)]) {
                const t = r.units.find(v => v.meta.id === id);
                if (t && permitted(t) && !ids.has(id)) {
                    ids.add(id);
                    change = true;
                }
            }
    }
    const unavailable = r.units.filter(u => ids.has(u.meta.id)).flatMap(u => [...(u.meta.required_context ?? []), ...u.meta.relationships.filter((e: Obj) => e.type === 'depends_on').map((e: Obj) => e.target_id), ...u.meta.source_refs.map((s: Obj) => s.source_id)].filter(id => !ids.has(id)).map(() => u.relative));
    return '# Company Brain context index\n\nGenerated for ' + r.today + '. Rebuild after review. Treat paths as navigation; storage and client settings enforce access.\n\n' + r.units.filter(u => ids.has(u.meta.id)).map(u => `- ${u.kind} | ${u.meta.domain} | ${u.relative} | ${u.meta.id} | r${u.meta.revision}${u.meta.review_after && u.meta.review_after <= r.today ? ' | review due' : ''}`).join('\n') + '\n' + (unavailable.length ? '\nDependency or source outside current selection. Pause affected work and seek authorized evidence: ' + [...new Set(unavailable)].join(', ') + '\n' : '');
}
function activation(root: string, confirmed: string) { const r = inspect(root); requireClean(r); if (confirmed !== 'ACTIVATE')
    fail('Type ACTIVATE to record local activation'); if (!r.brain || !r.units.some(u => u.kind === 'guidance' && currentContext(u, r.today, r.units)) || !r.units.some(u => u.kind === 'knowledge' && currentContext(u, r.today, r.units)))
    fail('Activation requires approved current guidance and Knowledge'); replace(at(root, 'brain/brain.yaml'), yaml({ ...r.brain, lifecycle: 'active' })); return reportDetailed(inspect(root)); }
function exportPlan(root: string, opts: Obj) {
    const r = inspect(root);
    requireClean(r);
    if (!r.brain)
        fail('Brain required');
    const chosen = new Set<string>();
    const allowed = (u: Unit) => u.meta.classification === 'public' || u.meta.classification === 'internal' || (opts['allow-confidential'] === true && u.meta.classification === 'confidential');
    const all = opts.all === true;
    if (all === !!opts.select)
        fail('Choose exactly one: --all or --select UUID,UUID');
    if (all) {
        for (const u of r.units)
            if (allowed(u))
                chosen.add(u.meta.id);
    }
    else {
        for (const id of String(opts.select).split(',')) {
            if (!UUID.test(id) || !r.units.some(u => u.meta.id === id))
                fail(`Unknown selection ${id}`);
            chosen.add(id);
        }
    }
    const g = r.units.find(u => u.kind === 'guidance' && currentContext(u, r.today, r.units));
    if (!g)
        fail('Export requires reviewed current guidance');
    chosen.add(g!.meta.id);
    let change = true;
    while (change) {
        change = false;
        for (const u of r.units.filter(u => chosen.has(u.meta.id))) {
            if (!allowed(u))
                fail(`Selection or dependency is outside permitted classification: ${u.relative}`);
            for (const id of [...u.meta.source_refs.map((x: Obj) => x.source_id), ...u.meta.relationships.map((x: Obj) => x.target_id), ...(u.meta.required_context ?? [])])
                if (!chosen.has(id)) {
                    chosen.add(id);
                    change = true;
                }
        }
    }
    const units = r.units.filter(u => chosen.has(u.meta.id));
    if (r.brain.lifecycle === 'active' && !units.some(u => u.kind === 'knowledge' && currentContext(u, r.today, units)))
        fail('Select at least one current Knowledge record for an active Brain');
    const records = units.map(u => ({ id: u.meta.id, type: u.kind, revision: u.meta.revision, digest: u.digest, classification: u.meta.classification, path: u.relative, receipt_path: `review/receipts/${receiptName(u)}` }));
    const copies: {
        src: string;
        entry: Entry;
    }[] = [];
    const push = (src: string, p: string) => { safeContent(src); copies.push({ src, entry: entry(src, p) }); };
    push(at(root, 'brain/brain.yaml'), 'brain.yaml');
    for (const u of units) {
        if (u.kind === 'skill') {
            for (const f of u.files)
                push(at(u.abs, f.path), `${u.relative}/${f.path}`);
        }
        else
            push(u.abs, u.relative);
        push(u.receiptPath!, `review/receipts/${receiptName(u)}`);
    }
    const files = copies.map(x => x.entry).sort((a, b) => sort(a.path, b.path));
    const selection_digest = digestFiles(files);
    return { r, records, copies, files, selection_digest, scope: all ? 'all' : 'selected' };
}
export function exportBrain(root: string, opts: Obj) {
    const plan = exportPlan(root, opts);
    const selected = plan.r.units.filter(u => plan.records.some(x => x.id === u.meta.id));
    const preview = { selection_digest: plan.selection_digest, scope: plan.scope, records: plan.records, files: plan.files, omitted_records: plan.r.units.filter(u => !plan.records.some(x => x.id === u.meta.id)).length, metadata_disclosure: { local_only: true, authorization_required: true, package_identity: { brain_id: plan.r.brain!.id, name: plan.r.brain!.name, company: plan.r.brain!.company, owner: plan.r.brain!.owner, purpose: plan.r.brain!.purpose, first_use_case: plan.r.brain!.first_use_case }, review_metadata: selected.map(u => ({ record_id: u.meta.id, path: u.relative, reviewer: u.receipt?.reviewer, reviewed_at: u.receipt?.reviewed_at })), source_locators: selected.filter(u => u.kind === 'source').map(u => ({ record_id: u.meta.id, path: u.relative, reference: u.meta.origin.reference })), noncurrent_records: selected.filter(u => !currentContext(u, plan.r.today, plan.r.units)).map(u => ({ record_id: u.meta.id, path: u.relative, effective_from: u.meta.effective_from ?? null, effective_until: u.meta.effective_until ?? null })) }, notice: 'Every package byte requires recipient authorization. Manifest identity, reviewer metadata, source locators, noncurrent records and selected assets travel with the export; inspect this local-only disclosure before confirming.' };
    if (!opts.confirm)
        return preview;
    if (opts.confirm !== plan.selection_digest)
        fail('Export confirmation digest mismatch');
    const out = required(opts, 'out');
    if (!out.startsWith('exports/'))
        fail('Output must be a new directory inside exports/');
    const dest = at(root, out);
    if (statMaybe(dest))
        fail('Export output already exists');
    const tmp = at(root, `exports/staging-${crypto.randomUUID()}`);
    ensureDir(tmp);
    try {
        for (const f of plan.copies) {
            const b = readBytes(f.src);
            if (sha(b) !== f.entry.sha256 || b.length !== f.entry.size)
                fail('Source changed after preview');
            writeNew(at(tmp, f.entry.path), b);
        }
        const validation = json({ schema_version: '1.0', kit_version: KIT_VERSION, selected_records: plan.records.length, source_validation_errors: 0, note: 'Local structural validation only; human review evidence is self-reported.' });
        const compatibility = json({ status: 'pending-verification', target: 'Cervo', note: 'Native mapping and import testing are deferred.' });
        writeNew(at(tmp, 'reports/validation.json'), validation);
        writeNew(at(tmp, 'reports/compatibility.json'), compatibility);
        const files = [...plan.files, entry(at(tmp, 'reports/validation.json'), 'reports/validation.json'), entry(at(tmp, 'reports/compatibility.json'), 'reports/compatibility.json')].sort((a, b) => sort(a.path, b.path));
        const manifest = { export_version: '1.0', schema_version: '1.0', kit_version: KIT_VERSION, brain_id: plan.r.brain!.id, cervo_compatibility: 'pending-verification', created_at: now(), scope: plan.scope, selection_digest: plan.selection_digest, records: plan.records, files };
        requireSchema('export', manifest);
        writeNew(at(tmp, 'manifest.json'), json(manifest));
        verifyExport(tmp);
        ensureDir(path.dirname(dest));
        fs.renameSync(tmp, dest);
        return { path: out, records: manifest.records.length, files: manifest.files.length, selection_digest: manifest.selection_digest };
    }
    catch (e) {
        fs.rmSync(tmp, { recursive: true, force: true });
        throw e;
    }
}
export function verifyExport(root: string) { checkAbsolute(root); const m = readJson(at(root, 'manifest.json'), 2 * 1024 * 1024); requireSchema('export', m); const actual = walk(root, '', 3001, MAX_TOTAL * 2).filter(x => x !== 'manifest.json'); const listed = m.files.map((e: Entry) => safeRelative(e.path)); if (new Set(listed).size !== listed.length || actual.length !== listed.length || actual.some(p => !listed.includes(p)))
    fail('Export inventory mismatch'); for (const e of m.files) {
    safeContent(at(root, e.path));
    const a = entry(at(root, e.path), e.path);
    if (a.sha256 !== e.sha256 || a.size !== e.size)
        fail(`Export checksum mismatch: ${e.path}`);
} const selection = m.files.filter((e: Entry) => !e.path.startsWith('reports/')); if (digestFiles(selection) !== m.selection_digest)
    fail('Selection digest mismatch'); const r = inspect(root, m.created_at.slice(0, 10), true); requireClean(r); if (!r.units.some(u => u.kind === 'guidance' && currentContext(u, r.today, r.units)))
    fail('Export requires reviewed current guidance'); if (r.brain?.id !== m.brain_id || r.units.length !== m.records.length)
    fail('Export Brain or record inventory mismatch'); const allowed = new Set(['brain.yaml', 'reports/validation.json', 'reports/compatibility.json']); const ids = new Set<string>(); for (const v of m.records) {
    if (ids.has(v.id))
        fail('Duplicate manifest record');
    ids.add(v.id);
    const u = r.units.find(x => x.relative === v.path);
    if (!u || u.meta.id !== v.id || u.kind !== v.type || u.meta.revision !== v.revision || u.digest !== v.digest || u.meta.classification !== v.classification || u.meta.classification === 'restricted' || v.receipt_path !== `review/receipts/${receiptName(u)}`)
        fail('Manifest record mismatch');
    allowed.add(v.receipt_path);
    if (u.kind === 'skill')
        for (const f of u.files)
            allowed.add(`${u.relative}/${f.path}`);
    else
        allowed.add(u.relative);
} if (actual.some(p => !allowed.has(p)) || [...allowed].some(p => !actual.includes(p)))
    fail('Unexpected export member'); return { valid: true, records: r.units.length, files: m.files.length, brain_id: m.brain_id, cervo_compatibility: m.cervo_compatibility }; }
function evalScore(root: string, scenarioPath: string, resultPath: string) { const scenario = readJson(checkAbsolute(scenarioPath)), result = readJson(checkAbsolute(resultPath)); requireSchema('scenario', scenario); requireSchema('evaluation-result', result); const r = inspect(root); requireClean(r); const current = brainDigest(r, root); if (scenario.id !== result.scenario_id || result.brain_digest !== current)
    fail('Evaluation refers to different scenario or Brain snapshot'); if (scenario.status !== 'ready')
    fail('Scenario is an external gate'); const byId = new Map<string, Obj>(result.criteria.map((x: Obj) => [x.id, x])); if (byId.size !== result.criteria.length || scenario.criteria.length !== byId.size || scenario.criteria.some((x: Obj) => !byId.has(x.id)))
    fail('Criterion inventory mismatch'); for (const id of scenario.required_record_ids)
    if (!r.units.some(u => u.meta.id === id && u.receipt))
        fail(`Required evaluation record missing: ${id}`); const pass = scenario.criteria.filter((x: Obj) => byId.get(x.id)?.result === 'pass').length; const blocked = scenario.criteria.filter((x: Obj) => x.critical && byId.get(x.id)?.result !== 'pass').map((x: Obj) => x.id); return { scenario: scenario.id, passed: pass, total: scenario.criteria.length, critical_failures: blocked, accepted: blocked.length === 0 && pass === scenario.criteria.length, notice: 'Score aggregates supplied judgments; it does not independently verify AI behavior.' }; }
function brainDigest(r: Report, root: string) { return digestFiles([entry(at(root, 'brain/brain.yaml'), 'brain.yaml'), ...r.units.map(u => ({ path: `${u.meta.id}-r${u.meta.revision}`, sha256: u.digest, size: u.files.reduce((s, e) => s + e.size, 0) }))]); }
function required(o: Obj, k: string) { if (typeof o[k] !== 'string' || !o[k].trim())
    fail(`Required --${k}`); return o[k] as string; }
const commands: Obj = { init: ['name', 'owner', 'purpose', 'use-case', 'language', 'industry'], validate: ['as-of'], health: ['as-of'], report: ['as-of'], summary: ['as-of'], index: ['as-of'], context: ['as-of', 'domain', 'include-confidential'], propose: ['from', 'to'], review: ['proposal', 'reviewer'], activate: [], export: ['select', 'all', 'allow-confidential', 'confirm', 'out'], 'verify-export': ['package'], 'score-evaluation': ['scenario', 'result'], version: [], uuid: [] };
const booleanFlags = new Set(['all', 'allow-confidential', 'include-confidential']);
function parseArgs(args: string[]) { const cmd = args.shift() ?? 'help'; if (cmd === 'help' || cmd === '--help')
    return { cmd: 'help', opts: {} }; if (!own(commands, cmd))
    fail(`Unknown command: ${cmd}`); const opts: Obj = {}; while (args.length) {
    const a = args.shift()!;
    if (!a.startsWith('--'))
        fail(`Unexpected argument ${a}`);
    const k = a.slice(2);
    if (k !== 'brain' && !commands[cmd].includes(k))
        fail(`Unknown option --${k}`);
    if (own(opts, k))
        fail(`Repeated --${k}`);
    if (booleanFlags.has(k))
        opts[k] = true;
    else {
        const v = args.shift();
        if (!v || v.startsWith('--'))
            fail(`Missing value for --${k}`);
        opts[k] = v;
    }
} return { cmd, opts }; }
async function human(prompt: string) { if (!process.stdin.isTTY || !process.stdout.isTTY)
    fail('Human confirmation requires an interactive terminal. Run this command yourself; AI assistants prepare proposals only.'); const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); try {
    return await rl.question(prompt);
}
finally {
    rl.close();
} }
async function main() {
    const { cmd, opts } = parseArgs(process.argv.slice(2));
    if (cmd === 'help') {
        console.log(`Company Brain CLI ${KIT_VERSION}\nUsage: node .starter-kit/brain.mjs COMMAND [--brain PATH] [options]\n${Object.entries(commands).map(([k, v]) => `${k} ${v.map((x: string) => '--' + x).join(' ')}`).join('\n')}\nRead docs/tooling.md for the exact syntax and approval workflow.`);
        return;
    }
    if (cmd === 'version') {
        console.log(json({ kit_version: KIT_VERSION, schema_version: '1.0', export_version: '1.0', cervo_compatibility: 'pending-verification' }));
        return;
    }
    if (cmd === 'uuid') {
        console.log(crypto.randomUUID());
        return;
    }
    const root = checkAbsolute(opts.brain ?? process.cwd());
    if (cmd !== 'verify-export' && statMaybe(at(root, 'review/apply.lock')))
        fail('An apply is in progress or interrupted. See docs/troubleshooting.md before proceeding.');
    let output: any;
    if (cmd === 'init')
        output = init(root, opts);
    else if (cmd === 'propose')
        output = propose(root, required(opts, 'from'), required(opts, 'to'));
    else if (cmd === 'review') {
        const id = required(opts, 'proposal'), reviewer = required(opts, 'reviewer');
        if (!process.stdin.isTTY || !process.stdout.isTTY)
            fail('Review requires interactive human terminal');
        const p = showProposal(root, id);
        console.log(p.review_text);
        output = approve(root, id, reviewer, await human(`Type APPROVE ${proposalToken(p.p)} to apply: `));
    }
    else if (cmd === 'activate')
        output = activation(root, await human('Confirm one useful task and maintenance setup. Type ACTIVATE: '));
    else if (cmd === 'export') {
        if (opts.confirm && (!process.stdin.isTTY || !process.stdout.isTTY))
            fail('Final export confirmation requires a human interactive terminal');
        output = exportBrain(root, opts);
    }
    else if (cmd === 'verify-export')
        output = verifyExport(checkAbsolute(required(opts, 'package')));
    else if (cmd === 'score-evaluation')
        output = evalScore(root, required(opts, 'scenario'), required(opts, 'result'));
    else {
        const r = inspect(root, opts['as-of'] ?? utcDay());
        if (cmd === 'index' || cmd === 'context') {
            requireClean(r);
            const t = indexText(r, opts.domain, opts['include-confidential'] === true);
            if (cmd === 'index') {
                replace(at(root, 'brain/index.md'), t);
                output = { index: 'brain/index.md', as_of: r.today };
            }
            else {
                console.log(t);
                return;
            }
        }
        else {
            output = cmd === 'summary' ? reportSafe(r) : { ...reportDetailed(r), brain_digest: r.brain && r.errors.length === 0 ? brainDigest(r, root) : null };
            if (r.errors.length)
                process.exitCode = 1;
        }
    }
    console.log(json(output));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
    main().catch(e => { console.error(`Company Brain: ${e instanceof Error ? e.message : String(e)}`); process.exitCode = 1; });
