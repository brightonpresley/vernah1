$p = Start-Process -FilePath node -ArgumentList '.\.github\scripts\smoke-server.js' -PassThru
Start-Sleep -Seconds 2
try {
    $r = Invoke-WebRequest http://localhost:8080 -UseBasicParsing -TimeoutSec 5
    Write-Output "Smoke test OK - Status: $($r.StatusCode)"
    exit 0
} catch {
    Write-Error 'Smoke test failed'
    exit 1
} finally {
    if ($p) {
        Stop-Process -Id $p.Id -ErrorAction SilentlyContinue
    }
}
