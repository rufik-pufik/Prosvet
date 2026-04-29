@echo off
setlocal

cd /d "%~dp0"

echo [Atlas Sfera] Проверяю зависимости...
if not exist "node_modules" (
  echo [Atlas Sfera] node_modules не найден, запускаю npm install...
  call npm install
  if errorlevel 1 (
    echo.
    echo [Atlas Sfera] Не удалось установить зависимости.
    pause
    exit /b 1
  )
)

echo.
echo [Atlas Sfera] Запускаю локальный сервер...
echo [Atlas Sfera] После старта открой: http://localhost:3000
echo.

call npm start

endlocal
