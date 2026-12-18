@echo off
chcp 65001 >nul
setlocal
rem Cài loa Phicomm R1 mới: AI BOX (nếu chưa có) + R1 Link + trang Play Media + tài khoản R1 Hub.
rem Máy tính và loa cùng mạng nhà. Cần adb.exe: đặt file này cạnh adb.exe (thư mục Update-PhicommR1-v5.2.0) hoặc có adb trong PATH.
cd /d "%~dp0"
set ADB=adb
if exist "%~dp0adb.exe" set ADB="%~dp0adb.exe"
if exist "%USERPROFILE%\Downloads\Update-PhicommR1-v5.2.0\adb.exe" set ADB="%USERPROFILE%\Downloads\Update-PhicommR1-v5.2.0\adb.exe"
set /p IP=IP cua loa (vd YOUR_SPEAKER_IP):
if "%IP%"=="" goto :eof
%ADB% disconnect >nul 2>&1
%ADB% connect %IP%:5555
%ADB% -s %IP%:5555 shell "/system/bin/busybox wget -q -O - http://YOUR_SERVER_IP:8102/setup/install.sh | sh"
echo.
echo Xong. Neu loa vua cai AI BOX, loa se tu khoi dong lai (khoang 1 phut).
echo Quan ly loa: http://YOUR_SERVER_IP:8102/admin
pause
