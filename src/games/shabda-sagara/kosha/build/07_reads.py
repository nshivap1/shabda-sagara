#!/usr/bin/env python3 -I
"""Fresh, fixed-seed samples of the FINAL tail memberships per category route, for the hand read.
Usage: 07_reads.py <n> <route[@kind]> ...   Rows go to $KOSHA_WORK/tmp/reads/<route>.tsv (evidence text stays there, it is never shipped)."""
import sys, os, json, random
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work'); R = json.load(open(W + '/tmp/catalog_report.json'))['reads']
os.makedirs(W + '/tmp/reads', exist_ok=True); n = int(sys.argv[1])
for spec in sys.argv[2:]:
    route, _, kind = spec.partition('@')
    rows = [r for r in R.get(route, []) if (not kind or r[0].startswith(kind + ':'))]
    sole = [r for r in rows if r[4] == route]
    pool = sole if len(sole) >= n else rows
    pool = sorted(map(tuple, pool)); random.seed(int(os.environ.get('KOSHA_SEED', '20261216'))); smp = random.sample(pool, min(n, len(pool)))
    with open(f"{W}/tmp/reads/{spec.replace(':', '_').replace('@', '-')}.tsv", 'w') as fh:
        for i, r in enumerate(smp): fh.write(f"{i+1}\t" + '\t'.join(map(str, r)) + '\n')
    print(f"## {spec}: tail memberships {len(rows)}, through this route alone {len(sole)}, read {len(smp)}")
    for i, (pid, w, rar, ev, routes) in enumerate(smp):
        e = ev.split(' | ')[0] if routes == route else ev
        print(f"{i+1} {w} «{pid.split(':')[1][:14]}» {e.replace(route + '=', '')[:44]}")
