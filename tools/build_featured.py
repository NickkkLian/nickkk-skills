"""Rebuild the catalogue specimen from nk-clean-list's bundled fictional contact exports."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / 'plugins/nk-clean-list/skills/nk-clean-list'
target = ROOT / 'docs/assets/featured'

with tempfile.TemporaryDirectory() as tmp:
    out = Path(tmp) / 'demo'
    subprocess.run([sys.executable, '-B', str(SKILL / 'scripts/clean_list.py'), '--demo', '--out', str(out)], check=True)
    audit = json.loads((out / 'audit.json').read_text(encoding='utf-8'))
    counts = audit['counts']
    if counts['in'] != counts['clean'] + counts['merged'] + counts['empty'] + counts['not_contact']:
        raise SystemExit(f'the counts do not add up: {counts}')
    target.mkdir(parents=True, exist_ok=True)
    shutil.copy2(out / 'report.html', target / 'report.html')
shutil.copy2(SKILL / 'docs/first-screen.png', target / 'recorded-report.png')
record = {'synthetic': True, 'inputs': [{'file': s['file'], 'sha256': s['sha256']} for s in audit['sources']],
          'counts': counts}
(target / 'evidence.json').write_text(json.dumps(record, indent=2) + '\n')
(ROOT / 'docs/featured-evidence.js').write_text('window.FEATURED_EVIDENCE = ' + json.dumps(record, indent=2) + ';\n')
print('Built the specimen; every source row is accounted for.')
