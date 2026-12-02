param(
  [int]$Port = 8844
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = New-Object System.Net.HttpListener
$Prefix = "http://127.0.0.1:$Port/"
$Listener.Prefixes.Add($Prefix)

$Mime = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'
  '.css'='text/css; charset=utf-8'; '.svg'='image/svg+xml'
  '.json'='application/json'; '.mp3'='audio/mpeg'; '.mp4'='video/mp4'; '.webm'='video/webm'
  '.wav'='audio/wav'; '.lrc'='text/plain; charset=utf-8'; '.srt'='text/plain; charset=utf-8'
}

try {
  $Listener.Start()
} catch {
  Write-Host "Hindi makapagsimula ang Carol Quest server sa port $Port." -ForegroundColor Red
  Write-Host "Baka may lumang Carol Quest server na bukas. Isara muna ang lumang window at subukan ulit."
  Write-Host $_.Exception.Message
  Read-Host "Press Enter to close"
  exit 1
}

$Url = "http://127.0.0.1:$Port/CAROL_QUEST_PLAY.html?build=5.9.9-20261201-0945"
Write-Host ""
Write-Host "Carol Quest v5.9.9-20261201-0945 is ready!" -ForegroundColor Green
Write-Host $Url -ForegroundColor Cyan
Write-Host "Panatilihing bukas ang window na ito habang naglalaro."
Write-Host "Pindutin ang Ctrl+C para ihinto ang server."
Start-Process $Url

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Response = $Context.Response
    $Stream = $null
    try {
      $Request = $Context.Request
      $Path = [Uri]::UnescapeDataString($Request.Url.AbsolutePath)
      if ($Path -eq '/' -or $Path -eq '/index.html') { $Path = '/CAROL_QUEST_PLAY.html' }

      $Allowed = ($Path -match '^/CAROL_QUEST_PLAY\.html$') -or
        ($Path -match '^/(chart-tool|CHART_WORKSHOP|VOICE_WORKSHOP)\.html$') -or
        ($Path -match '^/src/[A-Za-z0-9_.-]+\.(js|css)$') -or
        ($Path -match '^/public/songs/[a-z0-9-]+\.(mp3|mp4|webm|wav|json|lrc|srt)$') -or
        ($Path -match '^/public/voices/[a-z0-9-]+\.(wav|mp3)$')
      if (-not $Allowed) {
        $Response.StatusCode = 404
        $Bytes = [Text.Encoding]::UTF8.GetBytes('Not found')
        $Response.ContentLength64 = $Bytes.Length
        if ($Request.HttpMethod -ne 'HEAD') { $Response.OutputStream.Write($Bytes,0,$Bytes.Length) }
      } else {
        $Relative = $Path.TrimStart('/').Replace('/',[IO.Path]::DirectorySeparatorChar)
        $File = [IO.Path]::GetFullPath((Join-Path $Root $Relative))
        if (-not $File.StartsWith([IO.Path]::GetFullPath($Root),[StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($File)) {
          $Response.StatusCode = 404
        } else {
          $Info = New-Object IO.FileInfo($File)
          $Length = [Int64]$Info.Length
          $Ext = [IO.Path]::GetExtension($File).ToLowerInvariant()
          if ($Mime.ContainsKey($Ext)) { $Response.ContentType = $Mime[$Ext] } else { $Response.ContentType = 'application/octet-stream' }
          $Response.Headers.Add('Accept-Ranges','bytes')
          $Response.Headers.Add('Cache-Control','no-store')
          $Start = [Int64]0
          $End = [Int64]($Length - 1)
          $RangeHeader = $Request.Headers['Range']
          if ($RangeHeader -match '^bytes=(\d*)-(\d*)$' -and $Length -gt 0) {
            if ($Matches[1] -ne '') { $Start = [Int64]$Matches[1] }
            if ($Matches[2] -ne '') { $End = [Math]::Min([Int64]$Matches[2],$Length-1) }
            if ($Matches[1] -eq '' -and $Matches[2] -ne '') { $Start = [Math]::Max([Int64]0,$Length-[Int64]$Matches[2]) }
            if ($Start -lt 0 -or $End -lt $Start -or $Start -ge $Length) {
              $Response.StatusCode = 416
              $Response.Headers.Add('Content-Range',"bytes */$Length")
            } else {
              $Response.StatusCode = 206
              $Response.Headers.Add('Content-Range',"bytes $Start-$End/$Length")
            }
          } else {
            $Response.StatusCode = 200
          }
          if ($Response.StatusCode -ne 416) {
            $Count = [Int64]($End-$Start+1)
            $Response.ContentLength64 = $Count
            if ($Request.HttpMethod -ne 'HEAD' -and $Count -gt 0) {
              $Stream = [IO.File]::OpenRead($File)
              [void]$Stream.Seek($Start,[IO.SeekOrigin]::Begin)
              $Buffer = New-Object byte[] 65536
              $Remaining = $Count
              while ($Remaining -gt 0) {
                $ReadSize = [Math]::Min([Int64]$Buffer.Length,$Remaining)
                $Read = $Stream.Read($Buffer,0,[int]$ReadSize)
                if ($Read -le 0) { break }
                $Response.OutputStream.Write($Buffer,0,$Read)
                $Remaining -= $Read
              }
            }
          }
        }
      }
    } catch [System.IO.IOException] {
      # Browser closed the tab or cancelled a media request. Keep the server running.
    } catch [System.Net.HttpListenerException] {
      # Client disconnected while receiving a response. Keep serving other requests.
    } catch {
      # Ignore one failed request; do not terminate the local game server.
    } finally {
      if ($null -ne $Stream) { $Stream.Dispose() }
      try { $Response.Close() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
