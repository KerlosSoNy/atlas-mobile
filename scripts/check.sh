#!/usr/bin/env bash
# Run after every task. Exit code 0 = safe to commit. See docs/AGENT-HANDOFF.md.
set -u
cd "$(dirname "$0")/.." || exit 1
fail=0

echo "1/4 Protected files (compared with main)"
protected='^(\.env|package\.json|package-lock\.json|app\.json|babel\.config\.js|metro\.config\.js|tsconfig\.json|tailwind\.config\.js|AGENTS\.md|ios/|android/)'
changed=$( (git diff --name-only main; git diff --name-only; git ls-files --others --exclude-standard) | sort -u | grep -E "$protected")
if [ -n "$changed" ]; then echo "FAIL: protected files changed:"; echo "$changed"; fail=1; else echo "ok"; fi

echo "2/4 TypeScript"
npx tsc --noEmit || fail=1

echo "3/4 Lint"
npx expo lint --no-cache || fail=1

echo "4/4 Android bundle"
npx expo export --platform android --output-dir /tmp/atlas-check-dist >/dev/null 2>&1 || { echo "FAIL: bundle"; fail=1; }
rm -rf /tmp/atlas-check-dist

if [ $fail -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "CHECKS FAILED: fix or undo before committing"; fi
exit $fail
