#!/usr/bin/env python3
"""Smoke-test actual distribution archives. Linux PTY simulates explicit synthetic owner input."""
from pathlib import Path
import hashlib
import json
import os
import re
import select
import shutil
import subprocess
import tempfile
import time
import uuid
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.0.0-rc.1'
DIST = ROOT / 'dist'
STAMP = '2026-12-05T12:30:00Z'

def run(work, *args, expect=0):
    result = subprocess.run(['node', '.starter-kit/brain.mjs', *args], cwd=work, text=True, capture_output=True, timeout=25)
    if result.returncode != expect:
        raise RuntimeError(f'{args}: {result.returncode}\n{result.stdout}\n{result.stderr}')
    return result.stdout


def human(work, args, prompt, answer):
    if os.name != 'posix':
        raise RuntimeError('Interactive smoke requires POSIX PTY; run on Linux CI')
    import pty
    master, slave = pty.openpty()
    proc = subprocess.Popen(['node', '.starter-kit/brain.mjs', *args], cwd=work, stdin=slave, stdout=slave, stderr=slave, close_fds=True)
    os.close(slave)
    data = b''
    entered = False
    deadline = time.monotonic() + 25
    try:
        while time.monotonic() < deadline:
            if select.select([master], [], [], 0.3)[0]:
                try:
                    b = os.read(master, 65536)
                except OSError:
                    break
                if not b:
                    break
                data += b
                match = re.search(prompt, data)
                if match and not entered:
                    if answer:
                        os.write(master, answer(match) + b'\n')
                    entered = True
            elif proc.poll() is not None:
                break
        if proc.poll() is None:
            proc.wait(timeout=max(1, deadline-time.monotonic()))
        if proc.returncode != 0 or not entered:
            raise RuntimeError(f'Interactive {args} failed: {proc.returncode}\n{data.decode(errors="replace")}')
        return data.decode(errors='replace')
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
        os.close(master)


def extract(filename, dest):
    p = DIST / filename
    with zipfile.ZipFile(p) as z:
        assert z.testzip() is None
        for name in z.namelist():
            assert all(part not in ('', '..', '.') for part in name.split('/'))
        z.extractall(dest)
    roots = list(dest.iterdir())
    assert len(roots) == 1 and roots[0].is_dir()
    return roots[0]


def common(kind, **extra):
    return dict(schema_version='1.0', id=str(uuid.uuid4()), type=kind, title='Synthetic archive smoke test', domain='company', owner='owner', classification='internal', revision=1, lifecycle='active', recorded_at=STAMP, source_refs=[], relationships=[], **extra)


def md(meta, body):
    return '---\n' + ''.join(f'{k}: {json.dumps(v, separators=(",", ":"))}\n' for k,v in meta.items()) + '---\n\n' + body + '\n'


def review(work, draft, target):
    p = json.loads(run(work, 'propose', '--from', draft, '--to', target))
    human(work, ['review','--proposal',p['id'],'--reviewer','Synthetic terminal test'], rb'Type APPROVE ([a-f0-9]{64}) to apply:', lambda m: b'APPROVE '+m.group(1))
    return p


def main():
    for line in (DIST/'checksums.sha256').read_text().splitlines():
        digest, name = line.split('  ')
        assert hashlib.sha256((DIST/name).read_bytes()).hexdigest() == digest
    with tempfile.TemporaryDirectory(prefix='company-brain-release-') as d:
        base = Path(d).resolve()
        work=extract(f'company-brain-starter-kit-v{VERSION}.zip',base/'workspace')
        assert not (work/'brain/brain.yaml').exists()
        assert not (work/'example-evidence').exists()
        run(work,'validate',expect=1)
        run(work,'init','--name','Synthetic smoke','--owner','owner','--purpose','Test archive','--use-case','Review one draft')
        source = common('source',source_type='interview',origin={'system':'manual','reference':'Fictional owner confirmation'},captured_at=STAMP)
        (work/'review/drafts/source.md').write_text(md(source,'# Synthetic source\nOwner confirms one approved service.'))
        review(work,'review/drafts/source.md','brain/sources/owner.md')
        refs=[{'key':'owner','source_id':source['id'],'locator':'Synthetic owner confirmation'}]
        knowledge=common('knowledge');knowledge['source_refs']=refs
        (work/'review/drafts/knowledge.md').write_text(md(knowledge,'# Service\nOne approved synthetic service.'))
        review(work,'review/drafts/knowledge.md','brain/knowledge/company/service.md')
        guidance=common('guidance');guidance['source_refs']=refs
        (work/'review/drafts/guidance.md').write_text(md(guidance,'# Guidance\nReview task outputs with owner.'))
        review(work,'review/drafts/guidance.md','brain/guidance.md')
        skill=common('skill',skill_name='draft-service',required_context=[knowledge['id']]);skill['source_refs']=refs
        sdir=work/'review/drafts/draft-service';sdir.mkdir();(sdir/'SKILL.md').write_text(md({'name':'draft-service','description':'Draft a synthetic service summary from reviewed Knowledge.'},'# Draft service\nUse reviewed facts and seek owner acceptance.'));(sdir/'skill.json').write_text(json.dumps(skill,indent=2)+'\n')
        review(work,'review/drafts/draft-service','brain/skills/draft-service')
        memory=common('memory',memory_type='lesson',occurred_at='2026-12-05',retention_review_after='2027-12-05');memory['source_refs']=refs
        (work/'review/drafts/lesson.md').write_text(md(memory,'# Lesson\nSynthetic review exercise.'))
        review(work,'review/drafts/lesson.md','brain/memory/lessons/smoke.md')
        knowledge['revision']=2
        (work/'review/drafts/knowledge.md').write_text(md(knowledge,'# Service\nOne approved synthetic service. Updated wording.'))
        review(work,'review/drafts/knowledge.md','brain/knowledge/company/service.md')
        assert (work/'review/history'/knowledge['id']/'r1').exists()
        human(work,['activate'],rb'Type ACTIVATE:',lambda m:b'ACTIVATE')
        run(work,'index')
        report=json.loads(run(work,'report'));assert report['counts']['records']==5 and report['counts']['errors']==0 and report['brain_lifecycle']=='active'
        preview=json.loads(run(work,'export','--all'))
        # The command is explicitly launched in the synthetic owner terminal with the preview digest.
        if os.name=='posix':
            import pty
            m,s=pty.openpty()
            proc=subprocess.Popen(['node','.starter-kit/brain.mjs','export','--all','--confirm',preview['selection_digest'],'--out','exports/smoke'],cwd=work,stdin=s,stdout=s,stderr=s,close_fds=True)
            os.close(s);data=b''
            try:
                deadline=time.monotonic()+25
                while time.monotonic()<deadline:
                    if select.select([m],[],[],0.3)[0]:
                        try: b=os.read(m,65536)
                        except OSError: break
                        if not b: break
                        data+=b
                    elif proc.poll() is not None: break
                assert proc.wait(timeout=5)==0,data.decode(errors='replace')
            finally:
                if proc.poll() is None:proc.kill();proc.wait()
                os.close(m)
        verified=json.loads(run(work,'verify-export','--package','exports/smoke'));assert verified['valid'] and verified['records']==5
        example=extract(f'company-brain-example-v{VERSION}.zip',base/'example')
        report=json.loads(run(example,'validate','--as-of','2026-12-05'));assert report['counts']['records']==21 and report['counts']['errors']==0
        context=run(example,'context','--domain','sales','--as-of','2026-12-05');assert 'pricing-december.md' in context and 'pricing-january.md' not in context and 'restricted-simulation' not in context
        source_repo=extract(f'company-brain-starter-kit-source-v{VERSION}.zip',base/'source')
        p=subprocess.run(['node','cli/dist/brain.mjs','verify-export','--package','interoperability/cervo/fixtures/fictional-export'],cwd=source_repo,text=True,capture_output=True,timeout=25)
        assert p.returncode==0,p.stderr
        assert json.loads(p.stdout)['records']==20
        assert (source_repo/'.github/workflows/ci.yml').exists()
    print('PASS: checksums and three archive extractions; clean setup; six interactive synthetic reviews; revision history; activation; context/index; confirmed export and verification; 21-record fictional workspace; 20-record interoperability fixture.')

if __name__=='__main__':
    main()
