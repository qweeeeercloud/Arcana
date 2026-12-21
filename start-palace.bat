@echo off
setlocal
title ARCANA - Memory Palace
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0launch-palace.ps1" %*
set "palace_exit=%errorlevel%"
if not "%palace_exit%"=="0" if "%~1"=="" pause
exit /b %palace_exit%
