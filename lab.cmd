@echo off
set PATH=C:\Program Files\nodejs;C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;%PATH%
cd /d "%~dp0"

if "%1"=="" (
  echo Usage: lab.cmd [command]
  echo.
  echo Commands:
  echo   configure-lab   Interactive credential setup
  echo   lab             Live token test against GitHub
  echo   demo-lab        Demo with mocked API
  echo   continue-lab    Full pipeline
  echo   lab-status      Check readiness
  echo   launch-lab      One-command launcher
  exit /b 1
)

call npm.cmd run %1
exit /b %ERRORLEVEL%