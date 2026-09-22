@echo off
echo ==============================================
echo AgriTwin AI Server and Web Server Launcher
echo ==============================================

echo Starting AI Crop Model Server (FastAPI)...
if exist venv\Scripts\python.exe (
    start "AgriTwin AI Server" cmd /k "venv\Scripts\python.exe ai_service.py"
) else if exist scratch\test_env\Scripts\python.exe (
    start "AgriTwin AI Server" cmd /k "scratch\test_env\Scripts\python.exe ai_service.py"
) else (
    start "AgriTwin AI Server" cmd /k "python ai_service.py"
)

echo Starting Web Server (Node.js)...
node server.js
