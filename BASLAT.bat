@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Batan Ada
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kur ve bu dosyayi tekrar ac.
  pause
  exit /b
)
if not exist node_modules (
  echo Ilk kurulum yapiliyor, biraz bekle...
  call npm install
)
set TT=
if exist kullanici.txt set /p TT=<kullanici.txt
if not "%TT%"=="" goto run
set /p TT=TikTok kullanici adini yaz (@ olmadan): 
echo %TT%>kullanici.txt
:run
echo.
echo Kullanici: %TT%   (degistirmek icin kullanici.txt dosyasini sil)
echo Bu pencereyi yayin bitene kadar KAPATMA.
echo.
start "" "http://localhost:3000/?live&overlay"
node server.js %TT%
pause
