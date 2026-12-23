# Toko Pizza Pecahan - server lokal sederhana (khusus komputer ini)
# Menyajikan folder ini di http://localhost:<port>/ tanpa perlu internet.
param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if (-not $root) { $root = Split-Path -Parent $MyInvocation.MyCommand.Path }
$rootFull = [System.IO.Path]::GetFullPath($root).TrimEnd('\') + '\'

$listener = $null
$port = 0
foreach ($p in 8080..8099) {
  try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    $l.Start()
    $listener = $l
    $port = $p
    break
  } catch { }
}
if (-not $listener) {
  Write-Host ''
  Write-Host '  Gagal membuka link lokal (port 8080-8099 sedang dipakai semua).' -ForegroundColor Red
  Write-Host '  Tutup jendela lain yang memakai link lokal, lalu coba lagi.'
  Read-Host '  Tekan Enter untuk keluar'
  exit 1
}

$url = "http://localhost:$port/index.html"
Write-Host ''
Write-Host '  =============================================================='
Write-Host '    TOKO PIZZA PECAHAN - LINK LOKAL (tanpa internet)'
Write-Host '  =============================================================='
Write-Host ''
Write-Host '    Link lokal : ' -NoNewline
Write-Host $url -ForegroundColor Cyan
Write-Host ''
Write-Host '    1. Browser akan terbuka otomatis. Kalau tidak, salin link di atas'
Write-Host '       ke Chrome atau Edge.'
Write-Host '    2. BIARKAN JENDELA INI TETAP TERBUKA selama bermain.'
Write-Host '    3. Tutup jendela ini untuk menghentikan link lokalnya.'
Write-Host ''
if (-not $NoBrowser) {
  try { Start-Process $url } catch { Write-Host '  (Browser tidak bisa dibuka otomatis. Salin link di atas secara manual.)' }
}

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.ico'  = 'image/x-icon'
  '.json' = 'application/json; charset=utf-8'
  '.txt'  = 'text/plain; charset=utf-8'
  '.mp3'  = 'audio/mpeg'
  '.ogg'  = 'audio/ogg'
  '.wav'  = 'audio/wav'
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      if ($req.HttpMethod -ne 'GET' -and $req.HttpMethod -ne 'HEAD') {
        $res.StatusCode = 405
      } else {
        $urlPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
        if ($urlPath.EndsWith('/')) { $urlPath += 'index.html' }
        $rel = $urlPath.TrimStart('/').Replace('/', '\')
        $full = $null
        try { $full = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($rootFull, $rel)) } catch { $full = $null }
        if ($full -and $full.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $full -PathType Leaf)) {
          $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
          $type = $mime[$ext]
          if (-not $type) { $type = 'application/octet-stream' }
          $bytes = [System.IO.File]::ReadAllBytes($full)
          $res.ContentType = $type
          $res.ContentLength64 = $bytes.Length
          $res.Headers['Cache-Control'] = 'no-store'
          if ($req.HttpMethod -eq 'GET') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
        } else {
          $res.StatusCode = 404
          $msg = [System.Text.Encoding]::UTF8.GetBytes('404 - Halaman tidak ditemukan')
          $res.ContentType = 'text/plain; charset=utf-8'
          $res.ContentLength64 = $msg.Length
          if ($req.HttpMethod -eq 'GET') { $res.OutputStream.Write($msg, 0, $msg.Length) }
        }
      }
    } catch {
      try { $res.StatusCode = 500 } catch { }
    } finally {
      try { $res.Close() } catch { }
    }
  }
} finally {
  try { $listener.Stop(); $listener.Close() } catch { }
}
