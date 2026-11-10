@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js, then reopen this file.
 pause
 exit /b 1
)
start "JP Portfolio Server" node server.cjs
start "" http://localhost:4173
