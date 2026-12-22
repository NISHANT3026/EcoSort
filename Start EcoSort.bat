@echo off
setlocal EnableExtensions DisableDelayedExpansion
if not exist "%~dp0index.html" goto missing
if not exist "%~dp0app\main.js" goto missing

start "" "%~dp0index.html"
if errorlevel 1 goto failed
exit /b 0

:missing
echo EcoSort could not find its project files.
echo Keep this launcher beside index.html and the app folder.
echo If you downloaded a ZIP, extract the entire folder first.
pause
exit /b 1

:failed
echo Windows could not open EcoSort in your default browser.
echo Open index.html in Microsoft Edge or Google Chrome.
pause
exit /b 1
