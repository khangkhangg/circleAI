# S0 step 1: build orbit-server and record wall time and peak compiler memory.
param([int]$Jobs = 2)
$repo = "$PSScriptRoot\..\design-debate\run\orbit"
$out = "$PSScriptRoot\out"
New-Item -ItemType Directory -Force $out | Out-Null
$env:CARGO_PROFILE_DEV_DEBUG = '0'
$start = Get-Date
$cargo = Start-Process cargo -ArgumentList "build -p orbit-server -j $Jobs" -WorkingDirectory $repo -NoNewWindow -PassThru -RedirectStandardError "$out\build.log"
$null = $cargo.Handle  # without this, ExitCode stays empty
$peak = 0; $minFree = [double]::MaxValue
while (-not $cargo.HasExited) {
    $sum = (Get-Process rustc, link -ErrorAction SilentlyContinue | Where-Object { $_.StartTime -ge $start } | Measure-Object PagedMemorySize64 -Sum).Sum
    $peak = [math]::Max($peak, [double]$sum)
    $minFree = [math]::Min($minFree, (Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory / 1MB)
    Start-Sleep -Milliseconds 700
}
$result = "exit=$($cargo.ExitCode) jobs=$Jobs seconds=$([int]((Get-Date) - $start).TotalSeconds) peak_compiler_commit_GB=$([math]::Round($peak/1GB,2)) min_free_commit_GB=$([math]::Round($minFree,2))"
$result | Out-File -Append -Encoding ascii "$out\build.txt"; $result
