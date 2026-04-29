Set-Location -LiteralPath $PSScriptRoot

Write-Host "[Atlas Sfera] Проверяю зависимости..."

if (-not (Test-Path -LiteralPath "node_modules")) {
  Write-Host "[Atlas Sfera] node_modules не найден, запускаю npm install..."
  npm install

  if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[Atlas Sfera] Не удалось установить зависимости."
    Read-Host "Нажми Enter для выхода"
    exit 1
  }
}

Write-Host ""
Write-Host "[Atlas Sfera] Запускаю локальный сервер..."
Write-Host "[Atlas Sfera] После старта открой: http://localhost:3000"
Write-Host ""

npm start
