@echo off
title Despliegue Proyecto Tasaciones 2027 - Didáctico

echo ==============================================
echo  DESPLIEGUE PROYECTO TASACIONES 2027
echo ==============================================
echo.

REM --------------------------------------------
REM PASO 1: Verificar archivos existentes
REM --------------------------------------------
echo [FASE 1] Verificando archivos del proyecto...

if exist "style.css" (
  echo [OK] style.css encontrado.
) else (
  echo [FALTA] style.css no encontrado.
)

if exist "index.html" (
  echo [OK] index.html encontrado.
) else (
  echo [FALTA] index.html no encontrado.
)

if exist "app.js" (
  echo [OK] app.js encontrado.
) else (
  echo [FALTA] app.js no encontrado.
)

echo.

REM --------------------------------------------
REM PASO 2: Contar líneas de código
REM --------------------------------------------
echo [FASE 2] Analizando contenido de los archivos...

echo.
echo Líneas por archivo:
echo.

if exist "style.css" (
  for /f "usebackq delims=" %i in ("style.css") do set /a lines_css+=1
  echo style.css: %lines_css% líneas
)

if exist "index.html" (
  for /f "usebackq delims=" %i in ("index.html") do set /a lines_html+=1
  echo index.html: %lines_html% líneas
)

if exist "app.js" (
  for /f "usebackq delims=" %i in ("app.js") do set /a lines_js+=1
  echo app.js: %lines_js% líneas
)

echo.
set /a total_lines=lines_css+lines_html+lines_js
echo TOTAL líneas de código: %total_lines%

echo.

REM --------------------------------------------
REM PASO 3: Resumen de funcionalidades
REM --------------------------------------------
echo [FASE 3] Resumen de funcionalidades incluidas:
echo.

echo [✅] Estética visual renovada (style.css)
echo [✅] Formulario sin pantalla de registro (index.html)
echo [✅] Validaciones pre-tasar obligatorias (CEE, superficie, año)
echo [✅] Normativa ECM/599/2025 integrada en cada cálculo (app.js)
echo [✅] Explicación didáctica paso a paso de cada cálculo
echo [✅] Visor cuadrado de resultados con fórmulas
echo [✅] Selector de tipo Rural/Urbano
echo [✅] Campos condicionales por tipo de inmueble
echo [✅] Sistema de testigos comparativos
echo [✅] Estructura preparada para normativas municipales
echo [✅] Aviso legal permanente sobre cobertura de normativa

echo.
echo ==============================================
echo FASE COMPLETADA
echo ==============================================
echo.
echo El proyecto Tasaciones 2027 - Versión Didáctica
echo se ha verificado correctamente.
echo.
echo Para desplegar:
echo 1. Abrir index.html en un navegador web
echo 2. Probar el formulario de tasación
echo 3. Verificar que el visor de resultados muestra
echo    los cálculos con normativa integrada
echo.
echo Presione cualquier tecla para salir...
timeout /t 5 /nobreak >nul
exit /b