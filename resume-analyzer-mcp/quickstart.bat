@echo off
REM Quick Start Guide for AI Career Coach Agent (Windows)

echo.
echo =================================
echo AI Career Coach Agent - Quick Start
echo =================================
echo.

REM Check if Node.js is installed
where /q node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js v18 or higher.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
where /q npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm is not installed.
    pause
    exit /b 1
)

echo [OK] Node.js and npm are installed

REM Check if Ollama is running
echo.
echo Checking Ollama connection...
curl -s http://localhost:11434/api/tags >nul 2>nul
if errorlevel 1 (
    echo [WARNING] Ollama is not running at http://localhost:11434
    echo Please start Ollama with: ollama serve
    echo.
    pause
    exit /b 1
)

echo [OK] Ollama is running

REM Check npm dependencies
echo.
echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Create .env if it doesn't exist
if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env >nul
    echo [OK] .env created. Please update with your settings if needed.
)

REM Start the server
echo.
echo Starting AI Career Coach Agent MCP Server...
echo Server will run on stdio transport (for MCP clients)
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
