$ErrorActionPreference = 'Stop'
$dir = Join-Path $PSScriptRoot 'public\songs'
$tracks = Get-Content -Raw (Join-Path $dir 'sources.json') | ConvertFrom-Json
$failed = 0
foreach ($track in $tracks) {
    $dest = Join-Path $dir ($track.id + '.mp3')
    $temp = $dest + '.part'
    if (Test-Path $dest) { Write-Host "Already exists: $($track.title)"; continue }
    $ok = $false
    foreach ($url in @($track.url, $track.alternate)) {
        try {
            Write-Host "Downloading $($track.title)..."
            Invoke-WebRequest -Uri $url -OutFile $temp -UseBasicParsing -UserAgent 'CarolQuestGame/2.1 (educational karaoke project)' -TimeoutSec 90
            $bytes = [System.IO.File]::ReadAllBytes($temp)
            if ($bytes.Length -lt 10000 -or -not (($bytes[0] -eq 73 -and $bytes[1] -eq 68 -and $bytes[2] -eq 51) -or ($bytes[0] -eq 255 -and ($bytes[1] -band 224) -eq 224))) { throw 'Response is not a recognizable MP3' }
            Move-Item $temp $dest
            $ok = $true
            break
        } catch {
            Write-Warning $_.Exception.Message
            Remove-Item $temp -ErrorAction SilentlyContinue
        }
    }
    if (-not $ok) { $failed++; Write-Warning "Failed: $($track.title). Download manually from $($track.source)" }
}
Write-Host "Finished. Recordings are in public/songs. $failed failed."
Write-Host "Pitch charts must match these recordings before scored play."
if ($failed -gt 0) { exit 1 }
