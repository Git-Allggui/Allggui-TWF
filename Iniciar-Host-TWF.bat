@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"

title Host TWF - Automatico

netstat -ano | findstr /R /C:":8000 .*LISTENING" >nul 2>&1
if %errorlevel%==0 (
  echo [AVISO] O Host TWF ja esta rodando na porta 8000.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale o Node.js 22.18.0+ e tente novamente.
  pause
  exit /b 1
)

where cloudflared >nul 2>nul
if errorlevel 1 (
  echo [ERRO] cloudflared nao encontrado. Instale com winget e abra um novo terminal.
  pause
  exit /b 1
)

if not exist "logs\repl" mkdir "logs\repl"
if not exist "config\chat-plugins" mkdir "config\chat-plugins"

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

if not exist "host-token.txt" (
  echo [ERRO] Crie o arquivo host-token.txt na pasta do projeto com o seu token.
  pause
  exit /b 1
)
set /p HOST_TOKEN=<host-token.txt
for /f "tokens=*" %%t in ("%HOST_TOKEN%") do set "HOST_TOKEN=%%t"

set "BRIDGE_URL=https://twf-host-bridge.gsr-pessoal-ct.workers.dev"
set "TUNNEL_LOG=%TEMP%\twf-cloudflared-%RANDOM%.log"

for /f "tokens=*" %%g in ('powershell -NoProfile -Command "[guid]::NewGuid().ToString()"') do set "HOST_LEASE_ID=%%g"
if not defined HOST_LEASE_ID set "HOST_LEASE_ID=%COMPUTERNAME%-%RANDOM%-%TIME%"

set "FORCE_TAKEOVER=false"
if /i "%TWF_FORCE_TAKEOVER%"=="1" set "FORCE_TAKEOVER=true"

echo [1/3] Subindo servidor Showdown na porta 8000...
start "TWF-Showdown" cmd /k "cd /d ""%~dp0"" && npm start"

timeout /t 4 /nobreak >nul

echo [2/3] Abrindo tunel Cloudflare...
start "TWF-Cloudflared" cmd /k "cloudflared tunnel --url http://localhost:8000 > ""%TUNNEL_LOG%"" 2>&1"

echo [3/3] Aguardando URL trycloudflare.com...
set "TUNNEL_URL="
for /l %%i in (1,1,40) do (
  for /f "tokens=*" %%u in ('powershell -NoProfile -Command "if (Test-Path '%TUNNEL_LOG%') { $m = Select-String -Path '%TUNNEL_LOG%' -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1; if ($m) { $m.Matches[0].Value } }"') do (
    set "TUNNEL_URL=%%u"
  )
  if defined TUNNEL_URL goto :heartbeat_loop
  timeout /t 1 /nobreak >nul
)

echo [AVISO] Nao consegui capturar o link trycloudflare.com. Veja a janela TWF-Cloudflared.
goto :cleanup_offline

:heartbeat_loop
echo Link ativo: %TUNNEL_URL%
:loop
powershell -NoProfile -Command "$body = @{ url = '%TUNNEL_URL%'; host = $env:COMPUTERNAME; leaseId = '%HOST_LEASE_ID%'; force = [bool]::Parse('%FORCE_TAKEOVER%') } | ConvertTo-Json; try { Invoke-RestMethod -Uri '%BRIDGE_URL%/host/heartbeat' -Method Post -Headers @{ Authorization = 'Bearer %HOST_TOKEN%' } -ContentType 'application/json' -Body $body -TimeoutSec 15 | Out-Null; exit 0 } catch { if ($_.Exception.Response -and $_.Exception.Response.StatusCode.value__ -eq 409) { exit 49 } else { exit 1 } }"
if %errorlevel%==49 (
  echo [%TIME%] [BLOQUEADO] Ja existe outro host ativo no Worker. Feche o host atual.
  pause
  exit /b 1
)
if errorlevel 1 (
  echo [%TIME%] Falha ao enviar heartbeat. Confira host-token.txt.
) else (
  echo [%TIME%] Heartbeat OK - Hub atualizado.
)
timeout /t 60 /nobreak >nul
goto :loop

:cleanup_offline
echo Encerrando e avisando o Worker que o host ficou offline...
powershell -NoProfile -Command "$body = @{ leaseId = '%HOST_LEASE_ID%'; force = $false } | ConvertTo-Json; try { Invoke-RestMethod -Uri '%BRIDGE_URL%/host/offline' -Method Post -Headers @{ Authorization = 'Bearer %HOST_TOKEN%' } -ContentType 'application/json' -Body $body -TimeoutSec 10 | Out-Null } catch {}"
pause
exit /b 1
