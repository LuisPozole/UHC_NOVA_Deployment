Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "      Levantando Servidores UHC NOVA      " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

Write-Host "`n[1/2] Iniciando Backend en un nuevo terminal..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/k", "title UHC Backend", "&&", "cd backend", "&&", "npm run dev"

Write-Host "[2/2] Iniciando Frontend en un nuevo terminal..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/k", "title UHC Frontend", "&&", "cd frontend", "&&", "npm run dev"

Write-Host "`nLos servidores se han iniciado exitosamente. Puedes usar las ventanas que acaban de abrirse." -ForegroundColor Green
