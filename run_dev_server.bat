@echo off
cd /d "%~dp0"
python -u dev_server.py > logs\server_dev_out.log 2> logs\server_dev_err.log
