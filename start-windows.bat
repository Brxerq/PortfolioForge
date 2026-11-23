@echo off
setlocal
rem No usage reports from Next.js to Vercel.
set "NEXT_TELEMETRY_DISABLED=1"
cd /d "%~dp0"
title PortfolioForge

where node >nul 2>nul
if errorlevel 1 goto nonode
node -e "var v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]==22&&v[1]>=12)?0:1)"
if errorlevel 1 goto nonode

node -e "var s=require('net').connect(3200,'127.0.0.1');s.on('connect',function(){process.exit(0)});s.on('error',function(){process.exit(1)})"
if not errorlevel 1 goto busy

set "PNPM=pnpm"
where pnpm >nul 2>nul
if not errorlevel 1 goto havepnpm
where corepack >nul 2>nul
if not errorlevel 1 (
  call corepack enable
  where pnpm >nul 2>nul
  if not errorlevel 1 goto havepnpm
)
echo Installing pnpm 12.5.1 (the tool that runs PortfolioForge) for this computer...
call npm install -g pnpm@12.5.1
where pnpm >nul 2>nul
if not errorlevel 1 goto havepnpm
set "PNPM=npx pnpm@12.5.1"
:havepnpm
rem An older pnpm may fail the install; say so before it starts.
set "PV=none"
for /f "delims=" %%v in ('%PNPM% --version 2^>nul') do set "PV=%%v"
if not "%PV%"=="none" if not "%PV:~0,3%"=="12." echo Note: this computer has pnpm %PV%. PortfolioForge uses 12.5.1. If the install fails, run: npm install -g pnpm@12.5.1

rem .modules.yaml is written when an install ends: an install that stopped half way runs again.
if not exist node_modules\.modules.yaml (
  echo First run: installing PortfolioForge. This can take a few minutes.
  call %PNPM% install --frozen-lockfile
  if errorlevel 1 goto failed
)

echo Starting the builder. A browser tab opens when it is ready.
echo Keep this window open while you work. Close it to stop PortfolioForge.
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 120;$i++){try{Invoke-WebRequest -UseBasicParsing http://127.0.0.1:3200 -TimeoutSec 2 | Out-Null;Start-Process http://127.0.0.1:3200;break}catch{Start-Sleep 2}}"
call %PNPM% dev:builder
if errorlevel 1 goto failed
goto end

:nonode
echo PortfolioForge needs Node.js 22.12 or newer, and it is missing or too old on this computer.
echo The Node.js download page opens now. Install the LTS version, then double-click this file again.
start "" https://nodejs.org/
goto fail

:busy
echo Port 3200 is already in use. PortfolioForge may already be running.
echo Open http://127.0.0.1:3200 in your browser. If that is not PortfolioForge, close the program that uses port 3200 and try again.
goto fail

:failed
echo.
echo Something went wrong. Read the lines above. If you cannot fix it, copy them into a new issue on the PortfolioForge GitHub page.

:fail
echo.
pause
exit /b 1

:end
pause
