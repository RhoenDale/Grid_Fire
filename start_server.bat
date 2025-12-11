@echo off
echo ===================================================
echo   Grid Fire Final - Local Server Launcher
echo ===================================================
echo.
echo Modern JavaScript modules require a web server to run.
echo This script attempts to start one for you.
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    echo [INFO] Python found. Starting server on port 8000...
    echo [INFO] Please open http://localhost:8000 in your browser.
    python -m http.server 8000
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    echo [INFO] Node.js found. Starting http-server on port 8000...
    call npx http-server . -p 8000 -c-1
    goto :eof
)

echo [ERROR] Neither Python nor Node.js were found in your PATH.
echo.
echo Please install Python (https://python.org) or Node.js (https://nodejs.org)
echo to run this game locally.
echo.
echo Alternatively, in VS Code, install the "Live Server" extension
echo and click "Go Live" at the bottom right.
echo.
pause
