@echo off
echo ==========================================
echo       Levantando Servidores UHC NOVA
echo ==========================================

echo [1/2] Iniciando Backend en un nuevo terminal...
start "UHC Backend" cmd /c "title UHC Backend && cd backend && npm run dev"

echo [2/2] Iniciando Frontend en un nuevo terminal...
start "UHC Frontend" cmd /c "title UHC Frontend && cd frontend && npm run dev"

echo.
echo Los servidores se han iniciado exitosamente.
echo Puedes cerrar esta ventana.
pause
