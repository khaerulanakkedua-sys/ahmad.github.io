@echo off
echo Link Tracker Pro - Windows Installation Script
echo ==============================================

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Node.js is not installed.
    echo Please install Node.js from https://nodejs.org/ and run this script again.
    pause
    exit /b 1
)

echo Node.js is available
node --version

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo npm is not installed. Please install npm.
    pause
    exit /b 1
)

echo npm is available

REM Install backend dependencies
echo.
echo Installing backend dependencies...
cd backend
npm install
if errorlevel 1 (
    echo Failed to install backend dependencies
    pause
    exit /b 1
)
echo Backend dependencies installed successfully

REM Initialize database
echo.
echo Initializing database...
npm run init-db
echo Database initialized

cd ..

REM Install frontend dependencies
echo.
echo Installing frontend dependencies...
cd frontend
npm install
if errorlevel 1 (
    echo Failed to install frontend dependencies
    pause
    exit /b 1
)
echo Frontend dependencies installed successfully

cd ..

echo.
echo Installation completed successfully!
echo.
echo Next steps:
echo 1. Start the backend server:
echo    cd backend && npm start
echo.
echo 2. In a new command prompt, start the frontend:
echo    cd frontend && npm run dev
echo.
echo 3. Open your browser and go to:
echo    http://localhost:3000
echo.
echo For more information, check README.md
echo Quick demo available in: simple-demo\demo.html

pause
