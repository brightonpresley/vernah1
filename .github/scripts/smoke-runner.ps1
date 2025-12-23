$p = Start-Process -FilePath node -ArgumentList '-e', "require('./.github/scripts/smoke-server.js'); setTimeout(()=>process.exit(0),3000)" -PassThru
Start-Sleep -Seconds 2
$ok = $false
for ($i = 0; $i -lt 5; $i++) {
    try {
        $r = Invoke-WebRequest http://localhost:8080 -UseBasicParsing -TimeoutSec 5
        Write-Output "Smoke test OK - Status: $($r.StatusCode)"
        $ok = $true
        break
    } catch {
        Start-Sleep -Seconds 1
    }
}
if (-not $ok) {
    Write-Error 'Smoke test failed'
    if ($p) { Stop-Process -Id $p.Id -ErrorAction SilentlyContinue }
    exit 1
}
if ($p) { Stop-Process -Id $p.Id -ErrorAction SilentlyContinue }
exit 0
