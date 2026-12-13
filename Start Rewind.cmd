@echo off
setlocal
cd /d "%~dp0"
set "version="
title Insta Wrapped - Rewind
echo.
echo   REWIND  /  Insta Wrapped
echo.
if not exist "data\" (
    mkdir "data"
    echo   Extract your Instagram JSON download into the new data folder.
    echo   Then double-click Start Rewind again.
    pause
    exit /b 1
)
if exist ".venv\Scripts\python.exe" (
    set "runner=.venv\Scripts\python.exe"
    goto ready
)
py -3 -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>&1
if not errorlevel 1 (
    set "runner=py"
    set "version=-3"
    goto ready
)
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" (
    set "runner=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
    goto ready
)
python -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>&1
if errorlevel 1 (
    echo   Install Python 3.10 or newer from python.org/downloads and try again.
    pause
    exit /b 1
)
set "runner=python"
:ready
if /I "%~1"=="--no-open" goto check
set "names="
set "music="
choice /C YN /N /M "Show display names in your private rankings? [Y/N] "
if not errorlevel 2 set "names=--names"
choice /C YN /N /M "Include audio from music-tagged stories when available? [Y/N] "
if not errorlevel 2 set "music=--story-audio"
echo Building your recap. Keep this window open.
"%runner%" %version% run.py %names% %music%
if errorlevel 1 (
    echo Check your data folder and the troubleshooting section in README.md.
    pause
    exit /b 1
)
echo Your recap is ready in output\index.html.
pause
exit /b 0
:check
"%runner%" %version% run.py --no-open
exit /b %errorlevel%
