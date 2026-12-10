@echo off
setlocal

set "ROOT=%~dp0"
set "FOG=%ROOT%fog-server"
set "PARKING=%ROOT%smart-parking-p01"
set "FRONT=%PARKING%\client"
set "PY_CMD="

where.exe node.exe >nul 2>&1
if errorlevel 1 (
    echo ERREUR : Node.js n'est pas installe ou absent du PATH.
    pause
    exit /b 1
)

where.exe npm.cmd >nul 2>&1
if errorlevel 1 (
    echo ERREUR : npm est introuvable.
    pause
    exit /b 1
)

if not exist "%FOG%\node_modules\express" (
    echo Installation des dependances du Fog...
    pushd "%FOG%"
    call npm.cmd install
    if errorlevel 1 (
        popd
        pause
        exit /b 1
    )
    popd
)

where.exe py.exe >nul 2>&1
if not errorlevel 1 set "PY_CMD=py"
if not defined PY_CMD (
    where.exe python.exe >nul 2>&1
    if not errorlevel 1 set "PY_CMD=python"
)
if not defined PY_CMD (
    echo ERREUR : Python est requis pour servir la page web.
    pause
    exit /b 1
)

echo Demarrage du tunnel ngrok...
where.exe ngrok.exe >nul 2>&1
if not errorlevel 1 (
    start "Ngrok - Place" cmd /k "ngrok http 8180"
) else (
    echo ngrok introuvable : le tunnel ne sera pas demarre.
)

echo Demarrage du serveur Fog...
start "Smart Parking - Fog" cmd /k "cd /d ""%FOG%"" && npm.cmd start"

echo Demarrage de la page web...
start "Smart Parking - Front" cmd /k "cd /d ""%FRONT%"" && %PY_CMD% -m http.server 8080 --bind 127.0.0.1"

timeout /t 3 /nobreak >nul
start "" "http://localhost:8080/parking.html"

echo.
echo Lanceur termine. Il n'ouvre pas VS Code.
echo Pour mettre P09 en ligne, Wokwi doit deja etre lance ou la carte ESP32 doit etre connectee.
echo La page web est disponible sur http://localhost:8080/parking.html
pause
