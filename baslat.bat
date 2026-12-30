@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist package.json (
  echo Once zip dosyasini bir klasore cikar, sonra bu dosyayi o klasorden ac.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js kurulu degil. https://nodejs.org adresinden LTS surumunu kur, sonra tekrar dene.
  pause
  exit /b 1
)
if not exist node_modules\sqlite3 (
  echo Ilk kurulum yapiliyor, internet gerekir...
  call npm install
  if errorlevel 1 (
    echo Kurulum tamamlanamadi. Bu pencerenin ekran goruntusunu gonder.
    pause
    exit /b 1
  )
)
echo Site aciliyor. Kapatmak icin bu pencereyi kapat.
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"
node server.js
pause
