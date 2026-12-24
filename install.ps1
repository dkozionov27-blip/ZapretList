param([Parameter(Mandatory=$true)][ValidatePattern('^[a-p]{32}$')][string]$ExtensionId)
$ErrorActionPreference='Stop'
$root=Join-Path $env:LOCALAPPDATA ZapretList
New-Item -ItemType Directory -Force -Path $root | Out-Null
$exe=Join-Path $root Bridge.exe
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll "/out:$exe" "$PSScriptRoot\Bridge.cs"
if ($LASTEXITCODE) {throw 'Build failed'}
$file=Join-Path $root host.json
$data=@{name='local.zapretlist';description='Zapret List';path=$exe;type='stdio';allowed_origins=@("chrome-extension://$ExtensionId/")}
[IO.File]::WriteAllText($file,($data | ConvertTo-Json))
$key='HKCU:\Software\Google\Chrome\NativeMessagingHosts\local.zapretlist'
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value $file
