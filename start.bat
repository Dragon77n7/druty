@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Nie znaleziono programu Node.js. Zainstaluj go ze strony https://nodejs.org i uruchom ten plik ponownie. & pause & exit /b)
echo Druty: http://localhost:8910
echo Aby zakończyć, zamknij to okno.
start "" http://localhost:8910
node narzedzia\serwer.mjs
pause
