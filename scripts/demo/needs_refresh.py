#!/usr/bin/env python3
"""Says whether the overview video is out of date: has anything the video films changed since the video was last committed?

    python3 scripts/demo/needs_refresh.py          # prints the changed files; exit 0 = rebuild, 1 = up to date
    npm run demo:check

In GitHub Actions it also writes `needed=true|false` and the file list to $GITHUB_OUTPUT.
"""
from __future__ import annotations

import os
import subprocess
import sys

VIDEO = 'docs/media/mathquest-overview.mp4'

# What appears on screen in the video. Content-only changes (generators, micro-skills, placement ladders) do not change the look.
WATCHED = (
    'web/src/pages/',
    'web/src/style.css',
    'web/src/locales/en.json',
    'web/public/brand/logo.svg',
    'shared/lessons/fractions5.ts',
    'shared/rewards.ts',
    'shared/feedback.ts',
    'shared/backgrounds.ts',
    'shared/palettes.ts',
    'scripts/demo/',
)
# Top-level web components (question player, keyboard, rewards, menu, visuals) count too, but not the ones the video never shows.
NOT_FILMED = ('web/src/main.tsx', 'web/src/OverviewVideo.tsx', 'web/src/newsVisuals.tsx', 'web/src/tour.tsx', 'web/src/tourVisuals.tsx', 'web/src/QrCode.tsx')


def filmed(f: str) -> bool:
    if f.startswith(WATCHED):
        return True
    top_level_component = f.startswith('web/src/') and f.count('/') == 2 and f.endswith('.tsx')
    return top_level_component and f not in NOT_FILMED


def git(*args: str) -> str:
    return subprocess.run(['git', *args], check=True, capture_output=True, text=True).stdout.strip()


def main() -> int:
    last = git('log', '-1', '--format=%H', '--', VIDEO)
    if not last:
        changed, reason = ['(no video committed yet)'], 'no video yet'
    else:
        files = [f for f in git('diff', '--name-only', f'{last}..HEAD').splitlines() if f]
        changed = [f for f in files if filmed(f)]
        reason = f'since {last[:7]} ({git("log", "-1", "--format=%cs", last)})'
    needed = bool(changed)
    print(f'overview video {"needs a rebuild" if needed else "is up to date"} {reason}')
    for f in changed[:40]:
        print(f'  {f}')
    out = os.environ.get('GITHUB_OUTPUT')
    if out:
        with open(out, 'a', encoding='utf8') as fh:
            fh.write(f'needed={"true" if needed else "false"}\n')
            fh.write('files<<EOF\n' + '\n'.join(changed[:40]) + '\nEOF\n')
    return 0 if needed else 1


if __name__ == '__main__':
    sys.exit(main())
