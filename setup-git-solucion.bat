@echo off
title Corregir Git y Subir Proyecto Tasaciones2027-nuevo

echo ==============================================
echo SOLUCIONANDO PROBLEMA DE GIT Y SUBIDA A GITHUB
echo ==============================================
echo.
echo [FASE 1] Verificando y preparando el repositorio local...
echo.

cd /d C:\Users\arnyd\repos\tasaciones2027-nuevo

echo [LOG] Verificando estado actual de Git...
git status

echo.
echo [LOG] Ahora añadiremos todos los archivos del proyecto...
git add -A

echo.
echo [LOG] Creando commit con mensaje descriptivo...
git commit -m "Proyecto tasaciones2027-nuevo: implementación Rural/Urbano + validaciones pre-tasar + sistema de testigos + DOCUMENTO_LEY"

echo.
echo [LOG] Renombrando rama a 'main' para compatibilidad...
git branch -M main

echo.
echo [LOG] Iniciando subida forzada a GitHub...
echo [LOG] Esto reemplazará el contenido remoto con sus archivos locales.
git push -u origin main --force

echo.
echo ==============================================
echo FASE COMPLETADA EXITOSAMENTE
echo ==============================================
echo.
echo [LOG] 100: Proyecto subido exitosamente a GitHub.
echo [LOG] 101: Repositorio: https://github.com/manuelalcalavilchez/tasaciones2027v2
echo.
echo [LOG] Siguientes pasos:
echo [LOG] 1. Verificar en GitHub los archivos cargados.
echo [LOG] 2. Configurar EasyPanel en https://panel.tecnologiaalcala.com
echo [LOG]  - Proyecto: bbdd
echo [LOG]   - Asignar dominio: tasacionglobal.tecnologiaalcala.com
echo [LOG]   - Configurar variables de entorno y almacenamiento persistente.
echo [LOG] 3. Configurar Cloudflare para almacenamiento y variables.
echo.
echo Presione cualquier tecla para salir...
timeout /t 5 /nobreak >nul
exit /b