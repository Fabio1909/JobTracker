#!/usr/bin/env bash
set -e
cd frontend && npm install && npm run build && cd ..
rm -rf backend/webdist
cp -r frontend/dist backend/webdist
mkdir -p dist
cd backend && go build -tags embedfrontend -o ../dist/job-tracker . && cd ..
echo "Binary at dist/job-tracker"
