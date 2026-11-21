@echo off
title MBVSV - Sangam Management System
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is not installed. Please install Node.js 20.19 or newer from https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing backend dependencies...
  call npm install
)

if not exist "client\node_modules" (
  echo Installing frontend dependencies...
  call npm --prefix client install
)

if not exist "client\dist\index.html" (
  echo Building frontend...
  call npm run build
)

echo Starting SANGAM server...
start "SANGAM Server" cmd /k "node server.js"

echo Waiting for the server to start...
timeout /t 4 /nobreak >nul

start "" msedge --app=http://localhost:5050
exit
