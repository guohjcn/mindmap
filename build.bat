@echo off
setlocal
set "ROOT=%~dp0"
pushd "%ROOT%" || exit /b 1

where node >nul 2>&1
if errorlevel 1 goto :no_node
where npm >nul 2>&1
if errorlevel 1 goto :no_node

if exist "%ROOT%.build-tools\rustup" set "RUSTUP_HOME=%ROOT%.build-tools\rustup"
if exist "%ROOT%.build-tools\cargo" set "CARGO_HOME=%ROOT%.build-tools\cargo"
if defined CARGO_HOME set "PATH=%CARGO_HOME%\bin;%PATH%"
if exist "%ROOT%.build-tools\npm-cache" set "npm_config_cache=%ROOT%.build-tools\npm-cache"

set "TAURI_CLI=%ROOT%node_modules\.bin\tauri.cmd"
if exist "%TAURI_CLI%" goto :build
echo Installing Tauri CLI ...
call npm install --no-save @tauri-apps/cli@2
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" goto :failed

:build
echo Building MindMap.exe ...
call "%TAURI_CLI%" build --no-bundle
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" goto :failed

set "EXE=%ROOT%src-tauri\target\release\mindmap.exe"
if not exist "%EXE%" goto :no_exe
if not exist "%ROOT%dist" mkdir "%ROOT%dist"
copy /Y "%EXE%" "%ROOT%dist\MindMap.exe" >nul
if errorlevel 1 goto :copy_failed

echo.
echo BUILD OK: %ROOT%dist\MindMap.exe
popd
if /I not "%~1"=="nopause" pause
exit /b 0

:no_node
echo ERROR: Node.js and npm are required.
set "RC=1"
goto :failed

:no_exe
echo ERROR: Build finished but %EXE% was not found.
set "RC=1"
goto :failed

:copy_failed
echo ERROR: Could not copy the exe to dist\MindMap.exe.
set "RC=1"
goto :failed

:failed
echo BUILD FAILED (error %RC%).
popd
if /I not "%~1"=="nopause" pause
exit /b %RC%
