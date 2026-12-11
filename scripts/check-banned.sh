#!/usr/bin/env bash
# Pattern cấm của AGENTS.md §4. Chạy ở bất kỳ đâu trong repo; tìm thấy là exit 1.
cd "$(dirname "$0")/.." || exit 2
PATTERN="ReactDOM\.render|gridfs|from 'form-data'|herokuapp\.com|firebase\.initializeApp|server\.tool\(|SSEServerTransport|maxSteps|useNewUrlParser|page\.accessibility"
grep -rnE "$PATTERN" --include='*.ts' --include='*.tsx' --exclude-dir=node_modules --exclude-dir=dist Exercise_Lab06 Homework_Lab06
status=$?
if [ "$status" -eq 1 ]; then echo "banned patterns: sạch"; exit 0; fi
echo "banned patterns: FAIL"
exit 1
