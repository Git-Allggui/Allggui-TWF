@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale o Node.js 22.18.0+ e tente novamente.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Instalando dependencias do servidor...
  call npm install --omit=dev
  if errorlevel 1 (
    echo Falha ao instalar dependencias.
    pause
    exit /b 1
  )
)

if not exist "dist" (
  echo Compilando o servidor...
  call npm run build
  if errorlevel 1 (
    echo Falha no build.
    pause
    exit /b 1
  )
)

echo Iniciando o servidor TWF...
call npm start
pause
