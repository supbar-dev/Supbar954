@echo off
rem Starts Supbar954 for testing. The iPad can use  http://<this PC's IPv4 address>:5173/  (see ipconfig).
cd /d "%~dp0"
if not exist node_modules (
  echo Installing packages first time...
  call npm install
)
echo.
echo ==============================================================
echo  Supbar954 is starting.
echo  On this PC:  http://localhost:5173/
echo  On the iPad: http://THIS-PC-ADDRESS:5173/   (IPv4 address below)
echo ==============================================================
ipconfig | findstr /i "IPv4"
echo.
start "" http://localhost:5173/
call npm run dev
