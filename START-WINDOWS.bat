@echo off
setlocal
cd /d "%~dp0"
echo WOMEN. Local Commerce Studio
where node >nul 2>&1 || (echo Install Node.js 20.19+ first. & pause & exit /b 1)
echo Start MySQL in XAMPP before continuing. Ensure the women database exists.
if not exist .env (
  call npm run setup
  if errorlevel 1 goto error
)
call npm ci
if errorlevel 1 goto error
call npm run db:migrate
if errorlevel 1 goto error
call npm run db:seed -- --local-admin
if errorlevel 1 goto error
call npm run build
if errorlevel 1 goto error
echo.
echo Storefront: http://localhost:4300
echo Admin: http://localhost:4300/admin/login
echo.
call npm start
goto end
:error
echo.
echo Setup failed. Check XAMPP MySQL status and .env settings.
pause
exit /b 1
:end
endlocal
