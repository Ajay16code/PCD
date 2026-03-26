@echo off
REM Startup script for PCD AI System

echo.
echo ============================================================
echo         PCD AI System - Startup Script
echo ============================================================
echo.

echo [1/3] Checking Python environment...
d:/INCUBATION/.venv/Scripts/python.exe --version
if errorlevel 1 (
    echo ERROR: Python environment not found!
    pause
    exit /b 1
)

echo.
echo [2/3] Running Supabase connection test...
cd /d d:\INCUBATION\pcd-ai-system
d:/INCUBATION/.venv/Scripts/python.exe test_supabase.py

echo.
echo [3/3] Starting FastAPI Backend...
echo.
echo ============================================================
echo Starting server on http://localhost:8000
echo Press Ctrl+C to stop
echo ============================================================
echo.

cd /d d:\INCUBATION\pcd-ai-system
d:/INCUBATION/.venv/Scripts/python.exe app/app.py

pause
