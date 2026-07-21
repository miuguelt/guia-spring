Dim shell, fso, scriptDir, cmd
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptDir = fso.GetParentFolderName(WScript.ScriptPosition)

' Construir comando para correr en el directorio del script
cmd = "cmd.exe /c cd /d """ & scriptDir & """ && python -u dev_server.py > logs/server_dev_out.log 2> logs/server_dev_err.log"

' Ejecutar de forma invisible (0) y sin esperar a que termine (False)
shell.Run cmd, 0, False
