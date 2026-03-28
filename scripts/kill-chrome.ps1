Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host 'All Chrome instances killed. You can now start with the debug flag.' -ForegroundColor Green