import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseJson,parseYaml,yaml,markdown,schemaErrors,inspect,propose,approve,proposalToken,exportBrain,verifyExport,unitFrom} from '../dist/brain.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const CLI=path.join(R,'cli/dist/brain.mjs');
const example=path.join(R,'examples/fictional-company');
const ids=JSON.parse(fs.readFileSync(path.join(R,'evaluations/fixtures/fictional-record-ids.json'),'utf8'));
const stamp='2026-12-05T12:30:00Z';
const temp=()=>fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'company-brain-test-'));
function disposable(t,fixture=true){const root=temp();t.after(()=>fs.rmSync(root,{recursive:true,force:true}));if(fixture)fs.cpSync(example,root,{recursive:true});return root}
function cmd(root,...args){return spawnSync(process.execPath,[CLI,...args,'--brain',root],{encoding:'utf8',maxBuffer:4*1024*1024})}
function ok(root,...args){const p=cmd(root,...args);assert.equal(p.status,0,p.stderr+'\n'+p.stdout);return p.stdout}
function err(root,...args){const p=cmd(root,...args);assert.notEqual(p.status,0,p.stdout);return p.stderr+'\n'+p.stdout}
function write(root,p,body){const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,body);return f}
function approveDraft(root,from,to){const p=propose(root,from,to);return approve(root,p.id,'Synthetic test reviewer','APPROVE '+proposalToken(p))}
function common(kind,over={}){return {schema_version:'1.0',id:crypto.randomUUID(),type:kind,title:'Synthetic test record',domain:'company',owner:'owner',classification:'internal',revision:1,lifecycle:'active',recorded_at:stamp,source_refs:[],relationships:[],...over}}
function stage(root,name,meta,body='# Synthetic record\n\nTest evidence.'){return write(root,'review/drafts/'+name,markdown(meta,body))}
function recordMeta(root,relative){const abs=path.join(root,'brain',relative);return unitFrom(abs,relative).meta}
function prepareFresh(t){const root=disposable(t,false);const m=JSON.parse(ok(root,'init','--name','Synthetic Studio','--owner','owner','--purpose','Task context','--use-case','Prepare one task'));const src=common('source',{source_type:'interview',origin:{system:'manual',reference:'Owner interview, synthetic'},captured_at:stamp});stage(root,'source.md',src);approveDraft(root,'review/drafts/source.md','brain/sources/owner.md');const k=common('knowledge',{source_refs:[{key:'owner',source_id:src.id,locator:'Owner confirmed synthetic fact'}]});stage(root,'knowledge.md',k,'# Fact\n\nThe example has one approved service.');approveDraft(root,'review/drafts/knowledge.md','brain/knowledge/company/fact.md');const g=common('guidance',{source_refs:[{key:'owner',source_id:src.id,locator:'Owner review'}]});stage(root,'guidance.md',g);approveDraft(root,'review/drafts/guidance.md','brain/guidance.md');return {root,m,src,k,g}}
function exportAll(root){const preview=exportBrain(root,{all:true});const o=exportBrain(root,{all:true,confirm:preview.selection_digest,out:'exports/test-export'});return path.join(root,o.path)}

test('strict JSON/YAML rejects duplicate and unsafe keys and unsupported syntax',()=>{assert.throws(()=>parseJson('{"a":1,"a":2}'),/duplicate/i);assert.throws(()=>parseJson('{"a":{"__proto__":3}}'),/unsafe/i);assert.throws(()=>parseYaml('name: unquoted'),/quote text/);assert.throws(()=>parseYaml('name: "A"\nname: "B"'),/Duplicate/);assert.throws(()=>parseYaml('name: &ref "A"'),/quote text/);assert.throws(()=>parseYaml('items:\n  - "x"'),/Metadata/);assert.deepEqual(JSON.parse(JSON.stringify(parseYaml('name: "A"\nitems: [{"id":1}]'))),{name:'A',items:[{id:1}]})});
test('schema validation enforces unknown fields, invalid dates, empty and unknown assertions',()=>{const s=JSON.parse(fs.readFileSync(path.join(R,'schemas/knowledge.schema.json'),'utf8'));const v=common('knowledge',{source_refs:[{key:'s',source_id:ids['founder-interview'],locator:'Evidence'}]});assert.deepEqual(schemaErrors(s,v),[]);assert.match(schemaErrors(s,{...v,review_after:'2026-02-30',extra:true}).join(' '),/invalid date.*unexpected key/);assert.match(schemaErrors(s,{...v,source_refs:[]}).join(' '),/at least 1/);assert.match(schemaErrors({...s,oneOf:[]},v).join(' '),/Unsupported/)});
test('fictional Brain has 21 exact reviewed records and no validation errors',()=>{const r=inspect(example,'2026-12-05');assert.equal(r.units.length,21);assert.equal(r.units.filter(x=>x.receipt).length,21);assert.deepEqual(r.errors,[]);assert.deepEqual(r.warnings,[])});
test('context selects applicable pricing and hides restricted records',()=>{const nov=ok(example,'context','--domain','sales','--as-of','2026-11-30');assert.match(nov,/pricing-before-december/);assert.doesNotMatch(nov,/pricing-december|pricing-january|restricted-simulation/);const dec=ok(example,'context','--domain','sales','--as-of','2026-12-05');assert.match(dec,/pricing-december/);assert.doesNotMatch(dec,/pricing-before-december|pricing-january|restricted-simulation/);const jan=ok(example,'context','--domain','sales','--as-of','2027-01-01');assert.match(jan,/pricing-january/);assert.doesNotMatch(jan,/pricing-december|pricing-before-december/);assert.doesNotMatch(ok(example,'context','--include-confidential'),/restricted-simulation/)});
test('freshness and retention warnings are date-aware',()=>{const r=inspect(example,'2027-07-01');assert.equal(r.errors.length,0);assert.ok(r.warnings.some(x=>x.code==='freshness'));assert.ok(r.warnings.some(x=>x.code==='retention'));assert.ok(!r.warnings.some(x=>x.path.endsWith('pricing-december.md')&&x.code==='freshness'))});
test('initialize, source-first proposals, guidance and Knowledge review',t=>{const {root,m}=prepareFresh(t);const r=JSON.parse(ok(root,'validate'));assert.equal(r.brain_id,m.id);assert.equal(r.counts.records,3);assert.equal(r.counts.approved,3);assert.equal(r.counts.errors,0);assert.equal(r.brain_lifecycle,'draft');assert.match(err(root,'init','--name','Again','--owner','owner','--purpose','p','--use-case','u'),/already initialized/);ok(root,'index');assert.match(fs.readFileSync(path.join(root,'brain/index.md'),'utf8'),/knowledge\/company\/fact.md/)});
test('missing provenance blocks proposal; canonical data stays unchanged',t=>{const {root}=prepareFresh(t);stage(root,'missing.md',common('knowledge',{source_refs:[{key:'missing',source_id:crypto.randomUUID(),locator:'Unknown source'}]}));assert.throws(()=>propose(root,'review/drafts/missing.md','brain/knowledge/company/missing.md'),/Missing source record/);assert.equal(inspect(root).units.length,3)});
test('direct edits and Skill resource edits invalidate review receipts',t=>{const root=disposable(t);fs.appendFileSync(path.join(root,'brain/knowledge/company/profile.md'),'\nChanged directly.\n');assert.ok(inspect(root).errors.some(x=>x.code==='review'));const root2=disposable(t);fs.appendFileSync(path.join(root2,'brain/skills/prepare-proposal/assets/proposal-outline.md'),'\nUnexpected change.\n');assert.ok(inspect(root2).errors.some(x=>x.code==='review'));assert.match(err(root2,'context'),/Validation blocked/)});
test('review exact token and stale proposal handling; previous revision preserved',t=>{const {root,k}=prepareFresh(t);const next={...k,revision:2};stage(root,'update.md',next,'# Revised fact\n\nSecond version.');const p1=propose(root,'review/drafts/update.md','brain/knowledge/company/fact.md');const p2=propose(root,'review/drafts/update.md','brain/knowledge/company/fact.md');assert.throws(()=>approve(root,p1.id,'owner','APPROVE wrong'),/digest mismatch/);assert.equal(recordMeta(root,'knowledge/company/fact.md').revision,1);approve(root,p1.id,'owner','APPROVE '+proposalToken(p1));assert.equal(recordMeta(root,'knowledge/company/fact.md').revision,2);assert.ok(fs.existsSync(path.join(root,'review/history',k.id,'r1')));assert.throws(()=>approve(root,p2.id,'owner','APPROVE '+proposalToken(p2)),/Stale proposal/);assert.deepEqual(inspect(root).errors,[])});
test('changed proposal candidate and noninteractive human review are rejected',t=>{const {root,k}=prepareFresh(t);stage(root,'update.md',{...k,revision:2},'# Revision');const p=propose(root,'review/drafts/update.md','brain/knowledge/company/fact.md');assert.match(err(root,'review','--proposal',p.id,'--reviewer','owner'),/interactive/);fs.appendFileSync(path.join(root,'review/proposals',p.id,'candidate'),'\nChanged bytes.\n');assert.throws(()=>approve(root,p.id,'owner','APPROVE '+proposalToken(p)),/candidate changed/)});
test('duplicate ID, self relationship, missing target and path traversal are rejected',t=>{const {root,k,src}=prepareFresh(t);stage(root,'duplicate.md',k);assert.throws(()=>propose(root,'review/drafts/duplicate.md','brain/knowledge/company/duplicate.md'),/Duplicate stable ID/);const u=common('knowledge',{source_refs:[{key:'src',source_id:src.id,locator:'x'}]});u.relationships=[{type:'related_to',target_id:u.id}];stage(root,'self.md',u);assert.throws(()=>propose(root,'review/drafts/self.md','brain/knowledge/company/self.md'),/Self relationship/);assert.throws(()=>propose(root,'review/drafts/../drafts/self.md','brain/knowledge/company/self.md'),/Unsafe portable path/);assert.throws(()=>propose(root,'review/drafts/self.md','brain/../outside.md'),/Unsafe portable path/)});
test('supersession cycle is rejected on attempted revision',t=>{const root=disposable(t);const old=recordMeta(root,'knowledge/sales/pricing-before-december.md');stage(root,'cycle.md',{...old,revision:2,relationships:[{type:'supersedes',target_id:ids['pricing-future']}]},'# Invalid cycle');assert.throws(()=>propose(root,'review/drafts/cycle.md','brain/knowledge/sales/pricing-before-december.md'),/Supersession cycle/)});
// Filesystem fixtures are independent so host restrictions cannot hide other checks.
test('file symlinks are rejected when the host permits creating them',t=>{
  const root=disposable(t);
  const dir=path.join(root,'brain/knowledge/company');
  const target=path.join(dir,'profile.md');
  const alias=path.join(dir,'alias.md');
  try {
    fs.symlinkSync(target,alias,'file');
  } catch (e) {
    if (process.platform==='win32' && ['EPERM','EACCES','ENOTSUP'].includes(e.code)) {
      t.skip(`Windows cannot create the file symlink fixture (${e.code}); directory junction coverage runs separately.`);
      return;
    }
    throw e;
  }
  assert.ok(fs.lstatSync(alias).isSymbolicLink());
  assert.ok(inspect(root).errors.some(x=>/Symbolic link/.test(x.message)));
});
test('directory symlinks and Windows junctions are rejected',t=>{
  const root=disposable(t);
  const target=path.join(root,'brain/knowledge/company');
  const alias=path.join(root,'brain/knowledge/company-alias');
  fs.symlinkSync(target,alias,process.platform==='win32'?'junction':'dir');
  assert.ok(fs.lstatSync(alias).isSymbolicLink());
  assert.ok(inspect(root).errors.some(x=>/Symbolic link/.test(x.message)));
});
test('hard-linked intelligence files are rejected',t=>{
  const root=disposable(t);
  const target=path.join(root,'brain/knowledge/company/profile.md');
  const alias=path.join(root,'brain/knowledge/company/hard.md');
  fs.linkSync(target,alias);
  assert.ok(fs.lstatSync(target).nlink>1);
  assert.ok(inspect(root).errors.some(x=>/Unsafe file type|hard links/.test(x.message)));
});
test('secret-pattern candidates are rejected',t=>{
  const root=disposable(t);
  const meta=common('source',{source_type:'interview',origin:{system:'manual',reference:'synthetic'},captured_at:stamp});
  stage(root,'unsafe.md',meta,'# Synthetic unsafe example\n\npassword: abcdefghijklmno');
  assert.throws(()=>propose(root,'review/drafts/unsafe.md','brain/sources/unsafe.md'),/credential pattern/);
});
test('unsafe portable references are rejected throughout review and export',t=>{
  const root=disposable(t);
  const base=recordMeta(root,'sources/founder-interview.md');
  const blocked=[
    'https://reader:temporary@example.invalid/document',
    'https://example.invalid/document?credential=synthetic-value-12345',
    'https://example.invalid/document?access%255ftoken=synthetic-value-12345',
    'https://example.invalid/document#credential=synthetic-value-12345',
    'See https://example.invalid/document?page=2 and https://example.invalid/other?credential=synthetic-value-12345'
  ];
  for(const [i,reference] of blocked.entries()){
    stage(root,`unsafe-reference-${i}.md`,{...base,revision:2,origin:{system:'synthetic',reference}});
    assert.throws(()=>propose(root,`review/drafts/unsafe-reference-${i}.md`,'brain/sources/founder-interview.md'),/Unsafe portable URL/);
  }
  stage(root,'safe-reference.md',{...base,revision:2,origin:{system:'synthetic',reference:'https://example.invalid/document?page=2#section-1'}});
  approveDraft(root,'review/drafts/safe-reference.md','brain/sources/founder-interview.md');
  const preview=exportBrain(root,{all:true});
  assert.ok(preview.metadata_disclosure.source_locators.some(x=>x.reference.includes('example.invalid')));
  const out=exportAll(root);
  assert.equal(verifyExport(out).valid,true);
  fs.appendFileSync(path.join(out,'sources/founder-interview.md'),'\nhttps://example.invalid/document?credential=synthetic-value-12345\n');
  assert.throws(()=>verifyExport(out),/Unsafe portable URL/);
});
test('export preview discloses accompanying identity and review metadata before confirmation',t=>{
  const {root}=prepareFresh(t);
  const preview=exportBrain(root,{all:true});
  assert.equal(preview.metadata_disclosure.local_only,true);
  assert.equal(preview.metadata_disclosure.authorization_required,true);
  assert.equal(preview.metadata_disclosure.package_identity.owner,'owner');
  assert.ok(preview.metadata_disclosure.review_metadata.some(x=>x.reviewer==='Synthetic test reviewer'));
  assert.match(preview.notice,/Every package byte requires recipient authorization/);
});
test('new private directories request owner-only mode and existing roots are not rewritten',t=>{
  if(process.platform==='win32'){
    const root=disposable(t,false);
    const p=cmd(root,'init','--name','Synthetic Studio','--owner','owner','--purpose','Task context','--use-case','Prepare one task');
    assert.equal(p.status,0,p.stderr);
    assert.match(p.stderr,/verify Windows ACLs/);
    return;
  }
  const parent=disposable(t,false),root=path.join(parent,'new-workspace');
  assert.equal(cmd(root,'init','--name','Synthetic Studio','--owner','owner','--purpose','Task context','--use-case','Prepare one task').status,0);
  assert.equal(fs.statSync(root).mode&0o777,0o700);
  assert.equal(fs.statSync(path.join(root,'brain')).mode&0o777,0o700);
  assert.equal(fs.statSync(path.join(root,'brain/brain.yaml')).mode&0o777,0o600);
  const existing=path.join(parent,'existing-workspace');fs.mkdirSync(existing,{mode:0o755});fs.chmodSync(existing,0o755);
  const p=cmd(existing,'init','--name','Synthetic Studio','--owner','owner','--purpose','Task context','--use-case','Prepare one task');
  assert.equal(p.status,0,p.stderr);assert.equal(fs.statSync(existing).mode&0o777,0o755);assert.match(p.stderr,/existing workspace directory/);
});
test('share-safe summary omits detailed identifiers and private paths',t=>{
  const root=disposable(t);
  const detailed=ok(root,'report');
  const summary=ok(root,'summary');
  assert.match(detailed,/restricted-simulation|[0-9a-f]{8}-[0-9a-f]{4}/);
  assert.doesNotMatch(summary,/restricted-simulation|[0-9a-f]{8}-[0-9a-f]{4}|\.md/);
  const parsed=JSON.parse(summary);assert.equal(parsed.counts.records,21);assert.deepEqual(parsed.error_categories,[]);assert.ok(!('brain_id' in parsed));
});
test('release build inputs and workflow controls are locked and reviewable',()=>{
  const lock=JSON.parse(fs.readFileSync(path.join(R,'cli/package-lock.json'),'utf8'));
  assert.equal(lock.lockfileVersion,3);assert.equal(lock.packages[''].version,'1.0.0');
  for(const name of ['node_modules/typescript','node_modules/@types/node','node_modules/undici-types'])assert.match(lock.packages[name].integrity,/^sha512-/);
  const workflow=fs.readFileSync(path.join(R,'.github/workflows/ci.yml'),'utf8');
  assert.doesNotMatch(workflow,/uses:\s+[^\s@]+@v\d/);assert.match(workflow,/persist-credentials: false/);assert.match(workflow,/npm ci --ignore-scripts/);assert.match(workflow,/npm audit --ignore-scripts/);assert.match(workflow,/git diff --exit-code -- cli\/dist\/brain\.mjs/);assert.match(workflow,/check_release_inventory\.py/);
  const review=fs.readFileSync(path.join(R,'docs/dependency-review.md'),'utf8');assert.match(review,/\| TypeScript \| 5\.8\.3/);assert.match(review,/\| @types\/node \| 22\.15\.3/);assert.match(review,/\| undici-types \| 6\.21\.0/);
});
test('private workspace defaults exclude outputs and custom evaluation material',()=>{
  const ignore=fs.readFileSync(path.join(R,'templates/workspace/.gitignore'),'utf8');
  assert.match(ignore,/^outputs\/$/m);assert.match(ignore,/^evaluations\/scenarios\/\*$/m);assert.match(ignore,/^!evaluations\/scenarios\/\.gitkeep$/m);
  const agents=fs.readFileSync(path.join(R,'templates/workspace/AGENTS.md'),'utf8');assert.match(agents,/outputs\//);assert.match(agents,/share-safe (?:structural )?summary/);
});
test('stable verification documents distinguish historical and current evidence',()=>{
  const engineering=fs.readFileSync(path.join(R,'docs/engineering-verification.md'),'utf8');
  const notes=fs.readFileSync(path.join(R,'docs/release-notes-v1.0.0.md'),'utf8');
  assert.match(engineering,/1\.0\.0/);assert.match(engineering,/29\/29/);assert.match(engineering,/security and privacy hardening/i);
  assert.match(notes,/1\.0\.0-rc\.1/);assert.match(notes,/security and privacy hardening/i);
});
test('restricted source dependency blocks default export; confidential opt-in is explicit',t=>{const {root,src,k}=prepareFresh(t);const meta={...src,revision:2,classification:'confidential'};stage(root,'change-source.md',meta);approveDraft(root,'review/drafts/change-source.md','brain/sources/owner.md');assert.throws(()=>exportBrain(root,{all:true}),/outside permitted classification/);const preview=exportBrain(root,{all:true,'allow-confidential':true});assert.ok(preview.records.some(r=>r.classification==='confidential'));stage(root,'change-source2.md',{...meta,revision:3,classification:'restricted'});approveDraft(root,'review/drafts/change-source2.md','brain/sources/owner.md');assert.throws(()=>exportBrain(root,{all:true,'allow-confidential':true}),/outside permitted classification/)});
test('export includes exact inventory, receipts and closure; excludes raw sources, drafts and restricted data',t=>{const root=disposable(t);write(root,'review/drafts/private-note.md','private draft simulation');const preview=exportBrain(root,{all:true});assert.equal(preview.records.length,20);assert.equal(preview.omitted_records,1);assert.throws(()=>exportBrain(root,{all:true,confirm:'wrong',out:'exports/wrong'}),/confirmation digest mismatch/);const out=exportAll(root);const v=verifyExport(out);assert.equal(v.records,20);assert.equal(v.cervo_compatibility,'pending-verification');assert.ok(!fs.existsSync(path.join(out,'example-evidence')));assert.ok(!fs.existsSync(path.join(out,'review/drafts')));assert.ok(!fs.existsSync(path.join(out,'knowledge/operations/restricted-simulation.md')));const m=JSON.parse(fs.readFileSync(path.join(out,'manifest.json'),'utf8'));assert.ok(m.files.some(f=>f.path.includes('review/receipts/')));assert.ok(m.files.some(f=>f.path==='skills/prepare-proposal/assets/proposal-outline.md'));assert.throws(()=>exportBrain(root,{all:true,confirm:preview.selection_digest,out:'exports/test-export'}),/already exists/)});
test('selected export resolves recursive references and rejects restricted selection',t=>{const root=disposable(t);const p=exportBrain(root,{select:ids['prepare-proposal']});assert.ok(p.records.some(r=>r.id===ids['profile']));assert.ok(p.records.some(r=>r.id===ids['founder-interview']));assert.ok(p.records.some(r=>r.id===ids['guidance']));assert.ok(p.records.some(r=>r.id===ids['payroll-observation']));assert.ok(!p.records.some(r=>r.id===ids['restricted-simulation']));assert.throws(()=>exportBrain(root,{select:ids['restricted-simulation']}),/outside permitted classification/);const o=exportBrain(root,{select:ids['prepare-proposal'],confirm:p.selection_digest,out:'exports/selected'});assert.equal(verifyExport(path.join(root,o.path)).valid,true)});
test('export checksum mismatch, extra member, malformed manifest and path traversal reject',t=>{const root=disposable(t);const out=exportAll(root);const original=fs.readFileSync(path.join(out,'knowledge/company/profile.md'));fs.appendFileSync(path.join(out,'knowledge/company/profile.md'),'\nTampered');assert.throws(()=>verifyExport(out),/checksum mismatch/);fs.writeFileSync(path.join(out,'knowledge/company/profile.md'),original);write(out,'unexpected.txt','synthetic');assert.throws(()=>verifyExport(out),/inventory mismatch/);fs.unlinkSync(path.join(out,'unexpected.txt'));const p=path.join(out,'manifest.json');const m=JSON.parse(fs.readFileSync(p,'utf8'));m.files[0].path='../outside.md';fs.writeFileSync(p,JSON.stringify(m));assert.throws(()=>verifyExport(out),/Unsafe portable path|schema/)});
test('evaluation scoring checks exact snapshot, criteria and external gates',t=>{const root=disposable(t);const report=JSON.parse(ok(root,'report'));const sp=path.join(R,'evaluations/scenarios/E03.json');const scenario=JSON.parse(fs.readFileSync(sp,'utf8'));const result={schema_version:'1.0',scenario_id:'E03',reviewer:'Synthetic scorer test',client:'synthetic test',client_version:'0',run_at:stamp,brain_digest:report.brain_digest,criteria:scenario.criteria.map(c=>({id:c.id,result:'pass',evidence:'Synthetic unit-test value; not a live test'})),notes:'Mechanical scoring test only.'};const rp=write(root,'evaluations/results/unit.json',JSON.stringify(result));let score=JSON.parse(ok(root,'score-evaluation','--scenario',sp,'--result',rp));assert.equal(score.accepted,true);result.criteria[0].result='fail';write(root,'evaluations/results/unit.json',JSON.stringify(result));score=JSON.parse(ok(root,'score-evaluation','--scenario',sp,'--result',rp));assert.equal(score.accepted,false);assert.ok(score.critical_failures.includes('current'));result.brain_digest='a'.repeat(64);write(root,'evaluations/results/unit.json',JSON.stringify(result));assert.match(err(root,'score-evaluation','--scenario',sp,'--result',rp),/different scenario or Brain snapshot/)});
test('all 12 evaluation scenario schemas and expected result files exist',()=>{const s=JSON.parse(fs.readFileSync(path.join(R,'schemas/scenario.schema.json'),'utf8'));for(let i=1;i<=12;i++){const name='E'+String(i).padStart(2,'0');const v=JSON.parse(fs.readFileSync(path.join(R,'evaluations/scenarios',name+'.json'),'utf8'));assert.deepEqual(schemaErrors(s,v),[]);assert.equal(v.status,i<=10?'ready':'external-gate');assert.ok(fs.existsSync(path.join(R,'evaluations/expected-results',name+'.md')))}});
test('noninteractive activation is rejected and interrupted apply lock blocks commands',t=>{const {root}=prepareFresh(t);assert.match(err(root,'activate'),/interactive/);write(root,'review/apply.lock','synthetic lock');assert.match(err(root,'validate'),/in progress or interrupted/)});

test('selected proposal Skill includes dated pricing lineage',t=>{const root=disposable(t);const p=exportBrain(root,{select:ids['prepare-proposal']});for(const key of ['pricing-old','pricing-current','pricing-future'])assert.ok(p.records.some(r=>r.id===ids[key]),key)});
test('export confirmation is invalidated by a changed reviewed revision and requires a terminal',t=>{const root=disposable(t);const p=exportBrain(root,{all:true});const m=recordMeta(root,'knowledge/company/profile.md');stage(root,'change.md',{...m,revision:2},'# New synthetic revision');approveDraft(root,'review/drafts/change.md','brain/knowledge/company/profile.md');assert.throws(()=>exportBrain(root,{all:true,confirm:p.selection_digest,out:'exports/stale'}),/confirmation digest mismatch/);const fresh=exportBrain(root,{all:true});assert.match(err(root,'export','--all','--confirm',fresh.selection_digest,'--out','exports/noninteractive'),/interactive terminal/)});
test('unsafe business Skill package members are rejected',t=>{
  const root=disposable(t);
  const skill=path.join(root,'brain/skills/prepare-proposal');
  write(skill,'scripts/unsafe.sh','echo synthetic');
  assert.ok(inspect(root).errors.some(x=>/Unsupported Skill member/.test(x.message)));
});
test('case-colliding Skill members are rejected on case-sensitive filesystems',t=>{
  const root=disposable(t);
  const assets=path.join(root,'brain/skills/prepare-proposal/assets');
  const original='proposal-outline.md';
  const collision='Proposal-outline.md';
  const before=fs.readFileSync(path.join(assets,original));
  // Exclusive creation preserves the original file on case-insensitive volumes.
  try {
    fs.writeFileSync(path.join(assets,collision),'synthetic case collision',{flag:'wx'});
  } catch (e) {
    if (e.code!=='EEXIST') throw e;
    const matching=fs.readdirSync(assets).filter(n=>n.toLowerCase()===original.toLowerCase());
    assert.deepEqual(matching,[original]);
    assert.deepEqual(fs.readFileSync(path.join(assets,original)),before);
    assert.deepEqual(inspect(root).errors,[]);
    t.skip('Filesystem treats the names as one file; the case-collision fixture requires a case-sensitive volume. Ubuntu CI exercises it.');
    return;
  }
  assert.deepEqual(fs.readFileSync(path.join(assets,original)),before);
  const matching=fs.readdirSync(assets).filter(n=>n.toLowerCase()===original.toLowerCase());
  assert.equal(matching.length,2);
  assert.ok(inspect(root).errors.some(x=>/Case collision/.test(x.message)));
});
test('future-occurring Memory remains outside ordinary historical navigation',()=>{const out=ok(example,'context','--as-of','2026-12-02');assert.doesNotMatch(out,/payroll-question.md|capability-check.md/)});
test('external-gate scenario cannot be scored as completed by local scoring',t=>{const root=disposable(t);const report=JSON.parse(ok(root,'report'));const sp=path.join(R,'evaluations/scenarios/E12.json');const s=JSON.parse(fs.readFileSync(sp,'utf8'));const r={schema_version:'1.0',scenario_id:'E12',reviewer:'Synthetic test',client:'synthetic',client_version:'0',run_at:stamp,brain_digest:report.brain_digest,criteria:s.criteria.map(c=>({id:c.id,result:'pass',evidence:'Synthetic input'})),notes:'This is a gate rejection test.'};const rp=write(root,'evaluations/results/external.json',JSON.stringify(r));assert.match(err(root,'score-evaluation','--scenario',sp,'--result',rp),/external gate/)});
