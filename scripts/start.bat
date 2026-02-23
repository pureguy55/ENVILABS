@echo off
REM TeamFlow — Windows 시작 스크립트
REM 사용법: start.bat [포트]

set PORT=%1
if "%PORT%"=="" set PORT=4000

echo.
echo *** TeamFlow 서버 시작: http://localhost:%PORT% ***
echo     Ctrl+C 로 종료
echo.

if not exist node_modules (
    echo [INFO] 의존성 설치 중...
    npm install
)

if not exist data mkdir data

node server/index.js
pause
