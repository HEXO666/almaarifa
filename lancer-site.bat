@echo off
REM lancer-site.bat : démarre un petit serveur local et ouvre le site.
REM (Le site ne peut pas être ouvert par double-clic sur index.html : le navigateur
REM  bloque fetch() sur les fichiers locaux.) Fermez cette fenêtre pour arrêter.
chcp 65001 >nul
cd /d "%~dp0"

where php >nul 2>nul
if %errorlevel%==0 (
  start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8000"
  php -S localhost:8000
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8000"
  python -m http.server 8000
  goto :eof
)

echo Ni PHP ni Python ne sont installes.
echo Ouvrez le dossier dans VS Code, puis clic droit sur index.html ^> "Open with Live Server".
pause
