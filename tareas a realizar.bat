@echo off
title Setup Proyecto Tasaciones2027-nuevo

echo ==============================================
echo INICIANDO CONFIGURACIÓN PROYECTO TASACIONES
echo ==============================================
echo.

echo ---------- PASO 1: Inicializar Git ----------
cd C:\Users\arnyd\repos\tasaciones2027-nuevo
git init
echo Git inicializado correctamente.
echo.

echo ---------- PASO 2: Añadir todos los archivos ----------
git add -A
echo Todos los archivos añadidos al staging.
echo.

echo ---------- PASO 3: Hacer commit ----------
git commit -m "Proyecto tasaciones2027-nuevo: implementación Rural/Urbano + validaciones pre-tasar + sistema de testigos"
echo Commit creado correctamente.
echo.

echo ---------- PASO 4: Conectar con GitHub ----------
echo Agregando origen remoto en GitHub...
git remote add origin https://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@github.com/manuelalcalavilchez/tasaciones2027v2.git
echo Origen remoto añadido.
echo.

echo ---------- PASO 5: Subir a GitHub (Push) ----------
git push -u origin main
echo ¡Push completado! El proyecto ahora está en GitHub.
echo.

echo ==============================================
echo CONFIGURACIÓN ADICIONAL RECOMENDADA
echo ==============================================
echo.
echo 1. Ir a https://github.com/manuelalcalavilchez/tasaciones2027v2
echo 2. Verificar que el subida fue correcta
echo.
echo 3. Configurar EasyPanel:
echo   - Entrar a https://panel.tecnologiaalcala.com
echo   - Proyecto: bbdd
echo   - Crear nuevo servicio asignando los archivos
echo   - Configurar variables de entorno (DATABASE_HOST, etc.)
echo   - Crear unidad de almacenamiento persistente
echo   - Asignar dominio: tasacionglobal.tecnologiaalcala.com
echo.
echo 4. Configurar Cloudflare:
echo   - Acceder a configuración DNS/Almacenamiento
echo   - Subir variables de entorno oportunas
echo   - Configurar persistencia de almacenamiento
echo.
echo ==============================================
echo FIN DEL SCRIPT
echo ==============================================
timeout /t 5 /nobreak >nul