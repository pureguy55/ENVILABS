; ================================================================
;  TeamFlow Windows Installer Script
;  NSIS (Nullsoft Scriptable Install System) v3
;  Builds: TeamFlow-Setup-1.0.0.exe
; ================================================================

Unicode True

; ── 기본 정보 ──────────────────────────────────────────────────
!define APP_NAME      "TeamFlow"
!define APP_VERSION   "1.0.0"
!define APP_PUBLISHER "TeamFlow Inc."
!define APP_URL       "https://github.com/pureguy55/ENVILABS"
!define APP_EXE       "teamflow-server.exe"
!define APP_PORT      "4000"
!define INSTALL_DIR   "$PROGRAMFILES64\TeamFlow"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\TeamFlow"

; ── 출력 파일 ──────────────────────────────────────────────────
Name "${APP_NAME} ${APP_VERSION}"
OutFile "..\dist\TeamFlow-Setup-${APP_VERSION}.exe"
InstallDir "${INSTALL_DIR}"
InstallDirRegKey HKLM "Software\TeamFlow" "InstallDir"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
SetCompressorDictSize 64

; ── 아이콘 ────────────────────────────────────────────────────
Icon "..\public\icon.ico"
UninstallIcon "..\public\icon.ico"

; ── 현대적인 UI ────────────────────────────────────────────────
!include "MUI2.nsh"
!include "FileFunc.nsh"

; MUI 설정
!define MUI_ABORTWARNING
!define MUI_ICON "..\public\icon.ico"
!define MUI_UNICON "..\public\icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP_NOSTRETCH
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_FINISHPAGE_RUN "$INSTDIR\TeamFlow.bat"
!define MUI_FINISHPAGE_RUN_TEXT "TeamFlow를 지금 실행합니다"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\README.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "README 파일 열기"
!define MUI_WELCOMEPAGE_TITLE "TeamFlow v${APP_VERSION} 설치 마법사에 오신 것을 환영합니다"
!define MUI_WELCOMEPAGE_TEXT "TeamFlow 팀 협업 플랫폼을 설치합니다.$\n$\n설치 전 다른 모든 프로그램을 종료하는 것을 권장합니다.$\n$\n계속하려면 '다음'을 클릭하세요."

; 설치 페이지
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\README.md"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

; 제거 페이지
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; 언어
!insertmacro MUI_LANGUAGE "Korean"

; ================================================================
;  설치 섹션
; ================================================================
Section "TeamFlow (필수)" SecMain

  SectionIn RO   ; 필수 섹션 – 체크 해제 불가

  SetOutPath "$INSTDIR"
  SetOverwrite on

  ; ── 핵심 서버 실행파일 ─────────────────────────────────────
  File "..\dist\teamflow-server.exe"

  ; ── 런처 스크립트 ──────────────────────────────────────────
  File "..\installer\TeamFlow.bat"

  ; ── README ─────────────────────────────────────────────────
  File "..\installer\README.txt"

  ; ── 아이콘 ─────────────────────────────────────────────────
  File "..\public\icon.ico"

  ; ── 레지스트리 등록 ────────────────────────────────────────
  WriteRegStr HKLM "Software\TeamFlow" "InstallDir" "$INSTDIR"
  WriteRegStr HKLM "Software\TeamFlow" "Version"    "${APP_VERSION}"

  ; ── 프로그램 추가/제거 등록 ───────────────────────────────
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "DisplayName"          "${APP_NAME}"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "DisplayVersion"       "${APP_VERSION}"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "Publisher"            "${APP_PUBLISHER}"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "URLInfoAbout"         "${APP_URL}"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "InstallLocation"      "$INSTDIR"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "DisplayIcon"          "$INSTDIR\icon.ico"
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "UninstallString"      '"$INSTDIR\Uninstall.exe"'
  WriteRegStr   HKLM "${UNINSTALL_KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKLM "${UNINSTALL_KEY}" "NoModify"             1
  WriteRegDWORD HKLM "${UNINSTALL_KEY}" "NoRepair"             1

  ; 설치 크기 계산
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKLM "${UNINSTALL_KEY}" "EstimatedSize" "$0"

  ; ── 언인스톨러 생성 ───────────────────────────────────────
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  ; ── 바탕화면 바로가기 ─────────────────────────────────────
  CreateShortcut "$DESKTOP\TeamFlow.lnk" \
    "$INSTDIR\TeamFlow.bat" "" \
    "$INSTDIR\icon.ico" 0 \
    SW_SHOWMINIMIZED "" \
    "TeamFlow 팀 협업 플랫폼 시작"

  ; ── 시작 메뉴 바로가기 ────────────────────────────────────
  CreateDirectory "$SMPROGRAMS\TeamFlow"
  CreateShortcut "$SMPROGRAMS\TeamFlow\TeamFlow.lnk" \
    "$INSTDIR\TeamFlow.bat" "" \
    "$INSTDIR\icon.ico" 0 \
    SW_SHOWMINIMIZED "" \
    "TeamFlow 팀 협업 플랫폼 시작"
  CreateShortcut "$SMPROGRAMS\TeamFlow\README.lnk" \
    "$INSTDIR\README.txt"
  CreateShortcut "$SMPROGRAMS\TeamFlow\제거.lnk" \
    "$INSTDIR\Uninstall.exe"

SectionEnd

; ================================================================
;  제거 섹션
; ================================================================
Section "Uninstall"

  ; 프로세스 종료 시도
  ExecWait 'taskkill /F /IM teamflow-server.exe /T' $0

  ; 파일 제거
  Delete "$INSTDIR\teamflow-server.exe"
  Delete "$INSTDIR\TeamFlow.bat"
  Delete "$INSTDIR\README.txt"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir  "$INSTDIR"

  ; 바로가기 제거
  Delete "$DESKTOP\TeamFlow.lnk"
  Delete "$SMPROGRAMS\TeamFlow\TeamFlow.lnk"
  Delete "$SMPROGRAMS\TeamFlow\README.lnk"
  Delete "$SMPROGRAMS\TeamFlow\제거.lnk"
  RMDir  "$SMPROGRAMS\TeamFlow"

  ; 레지스트리 제거
  DeleteRegKey HKLM "${UNINSTALL_KEY}"
  DeleteRegKey HKLM "Software\TeamFlow"

SectionEnd

; ================================================================
;  섹션 설명
; ================================================================
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} "TeamFlow 핵심 파일 (서버 실행파일, 런처, 아이콘)"
!insertmacro MUI_FUNCTION_DESCRIPTION_END
