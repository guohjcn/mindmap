@echo off
setlocal
set "ROOT=%~dp0"
pushd "%ROOT%" || exit /b 1

where node >nul 2>&1
if errorlevel 1 goto :no_node
where npm >nul 2>&1
if errorlevel 1 goto :no_node

echo Running automated tests ...
call npm test
set "RC=%ERRORLEVEL%"

if "%RC%"=="0" goto :passed
echo TESTS FAILED (error %RC%).
goto :done

:passed
echo.
echo ALL TESTS PASSED.
goto :done

:no_node
echo ERROR: Node.js and npm are required.
set "RC=1"

:done
popd
if /I not "%~1"=="nopause" pause
exit /b %RC%
