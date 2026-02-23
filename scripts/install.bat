@echo off
REM TeamFlow — Windows 설치 스크립트
REM 사용법: install.bat

echo.
echo *** TeamFlow 설치 스크립트 ***
echo.

REM Node.js 확인
node -v >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js가 설치되어 있지 않습니다.
    echo         https://nodejs.org 에서 Node.js 18 LTS 이상을 설치해주세요.
    pause
    exit /b 1
)

echo [OK] Node.js 확인됨:
node -v

echo.
echo [INFO] 의존성 설치 중...
npm install

echo.
echo [OK] 설치 완료!
echo.
echo 실행 방법:
echo   start.bat
echo   또는
echo   npm start
echo.
echo 브라우저: http://localhost:4000
echo.
echo 데모 계정:
echo   minjun@teamflow.kr / 1234 (관리자)
echo   suhyun@teamflow.kr / 1234 (디자이너)
echo   jihun@teamflow.kr  / 1234 (개발자)
echo.
pause
