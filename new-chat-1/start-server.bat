@echo off
set NODE_EXE=C:\Users\mima0\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe
if exist "%NODE_EXE%" (
  "%NODE_EXE%" server.js
) else (
  node server.js
)
pause
