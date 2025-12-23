$p = Start-Process -FilePath npx -ArgumentList 'http-server', 'dist', '-p', '8080', '--silent' -PassThru
Start-Sleep -Seconds 3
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
