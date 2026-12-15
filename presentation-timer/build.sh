#!/usr/bin/env bash
# Windows 설치 파일 빌드 (Linux: nsis 패키지 필요 / Windows: NSIS 설치 후 Git Bash에서 실행)
set -e
cd "$(dirname "$0")"
npm install
rm -rf dist
npx electron-builder --win dir --x64
mv "dist/win-unpacked/발표 타이머.exe" dist/win-unpacked/PresentationTimer.exe
(cd dist/win-unpacked/locales && ls | grep -vE '^(ko|en-US)\.pak$' | xargs rm -f)
cp build/icon.ico dist/win-unpacked/app.ico
(cd build && makensis -V2 installer.nsi)
ls -la dist/*.exe
