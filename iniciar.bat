@echo off
title CH Creaciones - Iniciar
echo Verificando Node.js...
node -v
echo.
echo Iniciando backend en http://localhost:4000
start "Backend CH" cmd /k "cd /d %~dp0Backend && npm install && npm run dev"
echo Iniciando frontend en http://localhost:4200
start "Frontend CH" cmd /k "cd /d %~dp0frontend-angular && npm install && npm start"
echo.
echo Esperando a que compile (puede tardar un minuto)...
timeout /t 60 >nul
start http://localhost:4200
