# S0 steps 3 to 8 and 10: start the built server on a fresh database, run s0.py, stop the server.
# -Keep leaves the server running and prints its process id.
param([switch]$Keep)
$repo = "$PSScriptRoot\..\design-debate\run\orbit"
$out = "$PSScriptRoot\out"
$data = "$out\data"
if (Test-Path $data) { Remove-Item -Recurse -Force $data }
New-Item -ItemType Directory -Force $data | Out-Null
$env:ORBIT_ENV = 'development'
$env:ORBIT_APP_KEY = 'b3JiaXQtZGV2ZWxvcG1lbnQta2V5LW5vdC1zZWNyZXQ='  # public dev key from Orbit's justfile
$exe = Get-Item "$PSScriptRoot\..\design-debate\run\port\orbit.exe"   # Orbit v0.6.0 Go server, see docs\spike\base.md
$setup = & $exe.FullName --database "$data\orbit.sqlite" --attachments "$data\attachments" --backups "$data\backups" setup-token init --origin http://127.0.0.1:18181
$token = [regex]::Match("$setup", '(?:token=|#)([A-Za-z0-9_\-.]+)').Groups[1].Value
$start = Get-Date
$server = Start-Process $exe.FullName -ArgumentList "--database `"$data\orbit.sqlite`" --attachments `"$data\attachments`" --backups `"$data\backups`" serve --listen 127.0.0.1:18180 --origin http://127.0.0.1:18181" -PassThru -NoNewWindow -RedirectStandardOutput "$out\server.log" -RedirectStandardError "$out\server.err"
try {
    for ($i = 0; $i -lt 100; $i++) {
        try { $null = Invoke-WebRequest http://127.0.0.1:18180/ -UseBasicParsing; break } catch { Start-Sleep -Milliseconds 200 }
    }
    $boot = [int]((Get-Date) - $start).TotalMilliseconds
    Start-Sleep 10
    $p = Get-Process -Id $server.Id
    $idle = "boot_ms=$boot idle_working_set_MB=$([int]($p.WorkingSet64/1MB)) idle_private_MB=$([int]($p.PrivateMemorySize64/1MB)) exe=$($exe.Name) exe_MB=$([int]($exe.Length/1MB))"
    python -I "$PSScriptRoot\s0.py" $token
    $p.Refresh()
    "$idle after_run_working_set_MB=$([int]($p.WorkingSet64/1MB))" | Tee-Object "$out\memory.txt"
}
finally {
    if ($Keep) { "server pid $($server.Id)" } else { Stop-Process -Id $server.Id }
}
