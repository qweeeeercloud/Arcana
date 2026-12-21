param(
    [ValidateRange(1, 65535)][int]$Port = 3188,
    [switch]$Build,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$address = "http://127.0.0.1:$Port"

function Test-PalaceServer {
    try {
        $page = Invoke-WebRequest -Uri $address -UseBasicParsing -TimeoutSec 1
        if ($page.Content -notmatch '<title>Arcana') { return $false }
        $reply = Invoke-RestMethod -Uri "$address/api/state" -TimeoutSec 1
        return ($null -ne $reply.library -and $null -ne $reply.palace)
    } catch {
        return $false
    }
}

if (-not (Test-PalaceServer)) {
    $listener = [Net.Sockets.TcpClient]::new()
    try {
        $listener.Connect('127.0.0.1', $Port)
        throw "Port $Port is already used by another service. Launch with -Port to choose a different port."
    } catch [Net.Sockets.SocketException] {
        # The port is available.
    } finally {
        $listener.Dispose()
    }

    $node = (Get-Command node.exe -ErrorAction Stop).Source
    Push-Location -LiteralPath $projectRoot
    try {
        if (-not (Test-Path -LiteralPath 'node_modules/vite/bin/vite.js')) {
            & npm.cmd ci
            if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }
        }
        if ($Build -or -not (Test-Path -LiteralPath 'dist/client/index.html') -or -not (Test-Path -LiteralPath 'dist/server/index.js')) {
            & npm.cmd run build
            if ($LASTEXITCODE -ne 0) { throw 'npm run build failed.' }
        }
        $previousPort = $env:PORT
        try {
            $env:PORT = [string]$Port
            $server = Start-Process -FilePath $node -ArgumentList 'dist/server/index.js' -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru
        } finally {
            $env:PORT = $previousPort
        }
        $ready = $false
        for ($attempt = 0; $attempt -lt 40 -and -not $server.HasExited; $attempt++) {
            if (Test-PalaceServer) { $ready = $true; break }
            Start-Sleep -Milliseconds 250
        }
        if (-not $ready) {
            if (-not $server.HasExited) { Stop-Process -InputObject $server }
            throw 'Palace failed to start. Run npm start in the project directory to see server output.'
        }
        Write-Output "Palace started at $address (PID $($server.Id))"
    } finally {
        Pop-Location
    }
} else {
    Write-Output "Palace is already running at $address"
}

if (-not $NoBrowser) {
    Start-Process "$address/?launch=$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
}
