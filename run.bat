@echo off
title SANGAM Launcher
echo Terminating any running SANGAM instances...
taskkill /f /im SANGAM.exe >nul 2>&1
timeout /t 1 /nobreak >nul

echo Starting SANGAM server...
start "" "%~dp0SANGAM.exe"
timeout /t 3 /nobreak >nul

echo Launching application in MS Edge...
start msedge --app=http://localhost:5050

exit
