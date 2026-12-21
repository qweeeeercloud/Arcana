$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$launcher = Join-Path $root 'launch-palace.ps1'
$icon = Join-Path $root 'public\arcana-azure.ico'
if (-not (Test-Path -LiteralPath $icon -PathType Leaf)) { throw 'Run node scripts/build-icons.mjs first.' }
if (-not (Test-Path -LiteralPath $launcher -PathType Leaf)) { throw 'Missing launch-palace.ps1.' }

$desktop = [Environment]::GetFolderPath('DesktopDirectory')
$shell = New-Object -ComObject WScript.Shell
$target = '(?:^|\s)-File\s+"?' + [regex]::Escape($launcher) + '"?(?=\s|$)'
foreach ($file in Get-ChildItem -LiteralPath $desktop -File -Filter '*.lnk') {
    $link = $shell.CreateShortcut($file.FullName)
    if ([IO.Path]::GetFileName($link.TargetPath) -notin 'powershell.exe', 'pwsh.exe') { continue }
    if ($link.Arguments -notmatch $target) { continue }
    if ($file.BaseName -eq 'ARCANA · 记忆殿堂') {
        $destination = Join-Path $desktop 'Arcana.lnk'
        if (Test-Path -LiteralPath $destination) { throw "Shortcut already exists: $destination" }
        $file = Rename-Item -LiteralPath $file.FullName -NewName 'Arcana.lnk' -PassThru
        $link = $shell.CreateShortcut($file.FullName)
    }
    $description = if ($file.BaseName -eq 'Arcana') { 'Arcana' } else { $link.Description }
    if ($link.IconLocation -ne "$icon,0" -or $link.WorkingDirectory -ne $root -or $link.Description -ne $description) {
        $link.IconLocation = "$icon,0"
        $link.WorkingDirectory = $root
        $link.Description = $description
        $link.Save()
    }
    Write-Output "Synchronized $($file.FullName)"
}
