@echo off
title TeamFlow v1.0.0
chcp 65001 >nul 2>&1
setlocal EnableDelayedExpansion

:: ════════════════════════════════════════════════════════
::  TeamFlow — Windows 런처
::  서버를 백그라운드로 시작하고 브라우저를 자동으로 엽니다
:: ════════════════════════════════════════════════════════

set PORT=4000
set APP_DIR=%~dp0
set SERVER_EXE=%APP_DIR%teamflow-server.exe
set DATA_DIR=%USERPROFILE%\TeamFlow
set DB_PATH=%DATA_DIR%\teamflow.db

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║    ⚡  TeamFlow  v1.0.0                  ║
echo  ║    팀 협업 프로젝트 관리 플랫폼           ║
echo  ╚══════════════════════════════════════════╝
echo.

:: ── 서버 파일 확인 ─────────────────────────────────────
if not exist "%SERVER_EXE%" (
    echo  [ERROR] teamflow-server.exe 를 찾을 수 없습니다.
    echo          설치 폴더를 확인하세요: %APP_DIR%
    pause
    exit /b 1
)

:: ── 데이터 폴더 생성 ───────────────────────────────────
if not exist "%DATA_DIR%" (
    mkdir "%DATA_DIR%"
    echo  [INFO] 데이터 폴더 생성: %DATA_DIR%
)

:: ── 이미 실행 중인지 확인 ──────────────────────────────
netstat -an 2>nul | find ":%PORT% " | find "LISTENING" >nul
if not errorlevel 1 (
    echo  [INFO] TeamFlow 서버가 이미 실행 중입니다.
    goto :open_browser
)

:: ── 서버 실행 ──────────────────────────────────────────
echo  [INFO] TeamFlow 서버를 시작합니다...
set PORT=%PORT%
set DB_PATH=%DB_PATH%
set NODE_ENV=production
start "" /B "%SERVER_EXE%"

:: ── 서버 준비 대기 (최대 15초) ────────────────────────
echo  [INFO] 서버 준비 중
set /a RETRY=0
:wait_loop
    timeout /t 1 /nobreak >nul
    set /a RETRY+=1
    <nul set /p "=."
    netstat -an 2>nul | find ":%PORT% " | find "LISTENING" >nul
    if not errorlevel 1 goto :server_ready
    if %RETRY% geq 15 goto :timeout_err
    goto :wait_loop

:timeout_err
echo.
echo  [ERROR] 서버 시작 시간이 초과되었습니다.
echo          바이러스 백신 또는 방화벽이 차단하지 않는지 확인하세요.
echo          포트 %PORT% 이 사용 가능한지 확인하세요.
pause
exit /b 1

:server_ready
echo.
echo  [OK] TeamFlow 서버가 준비되었습니다! (포트: %PORT%)

:open_browser
echo.
echo  ════════════════════════════════════════════
echo   🌐 접속 주소 : http://localhost:%PORT%
echo  ════════════════════════════════════════════
echo   📋 데모 계정 :
echo     minjun@teamflow.kr  /  1234  (관리자)
echo     suhyun@teamflow.kr  /  1234  (디자이너)
echo     jihun@teamflow.kr   /  1234  (개발자)
echo  ════════════════════════════════════════════
echo.
echo  [안내] 이 창을 닫으면 서버가 종료됩니다.
echo  [안내] 데이터 저장 위치: %DB_PATH%
echo.

:: ── 브라우저 열기 ──────────────────────────────────────
timeout /t 1 /nobreak >nul
start "" "http://localhost:%PORT%"

:: ── 서버 프로세스 유지 ─────────────────────────────────
echo  서버 실행 중... Ctrl+C 또는 창 닫기로 종료합니다.
echo.

:keepalive
    timeout /t 5 /nobreak >nul
    netstat -an 2>nul | find ":%PORT% " | find "LISTENING" >nul
    if not errorlevel 1 goto :keepalive

echo.
echo  [INFO] 서버가 종료되었습니다.
pause
endlocal
