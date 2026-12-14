param(
 [ValidateSet("stable","nightly")][string]$Channel="stable",
 [switch]$Rollback
)
$ErrorActionPreference="Stop"
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$dir=Join-Path $PSScriptRoot "..\tools"
New-Item -ItemType Directory -Force $dir | Out-Null
$target=Join-Path $dir "yt-dlp.exe"
$previous="$target.previous"
if($Rollback) {
 if(!(Test-Path $previous)){throw "No previous engine exists."}
 $temp="$target.swap"
 Move-Item $target $temp -Force
 Move-Item $previous $target -Force
 Move-Item $temp $previous -Force
 Write-Host "Previous engine restored. Restart Quiet Player."
 exit 0
}
$repo=if($Channel -eq "nightly"){"yt-dlp/yt-dlp-nightly-builds"}else{"yt-dlp/yt-dlp"}
$headers=@{"User-Agent"="Quiet-Player-Updater";"Accept"="application/vnd.github+json"}
$release=Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
$asset=$release.assets | Where-Object name -eq "yt-dlp.exe"
$sums=$release.assets | Where-Object name -eq "SHA2-256SUMS"
if(!$asset -or !$sums){throw "Release is missing the executable or checksum file."}
$temp=Join-Path $dir "yt-dlp.next.exe"
$sumFile=Join-Path $dir "SHA2-256SUMS.download"
try {
 Write-Host "Downloading official $Channel engine $($release.tag_name)..."
 Invoke-WebRequest $asset.browser_download_url -OutFile $temp -UseBasicParsing
 Invoke-WebRequest $sums.browser_download_url -OutFile $sumFile -UseBasicParsing
 $checks=[IO.File]::ReadAllText($sumFile)
 $line=($checks -split "`n" | Where-Object {$_ -match '^[a-fA-F0-9]{64}\s+\*?yt-dlp\.exe\s*$'} | Select-Object -First 1)
 if(!$line){throw "Executable checksum missing."}
 $expected=($line -split '\s+')[0]
 if((Get-FileHash $temp -Algorithm SHA256).Hash -ne $expected){throw "Checksum mismatch. Existing engine left unchanged."}
 & $temp --ignore-config --version
 if($LASTEXITCODE -ne 0){throw "Engine validation failed."}
 if(Test-Path $target){Copy-Item $target $previous -Force}
 Move-Item $temp $target -Force
 @{channel=$Channel;version=$release.tag_name;updated=(Get-Date -Format o);sha256=$expected} | ConvertTo-Json | Set-Content (Join-Path $dir "engine.json")
 Write-Host "Engine ready. Restart Quiet Player, then retry your video."
} finally {
 if(Test-Path $temp){Remove-Item $temp -Force}
 if(Test-Path $sumFile){Remove-Item $sumFile -Force}
}
