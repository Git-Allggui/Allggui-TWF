@echo off
title Servidor Pokemon Showdown Custom
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "fnm env --use-on-cd | Out-String | Invoke-Expression; node pokemon-showdown start --no-security"
pause
