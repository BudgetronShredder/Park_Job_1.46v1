# Park Job: re-render every Ink style sprite sheet with Blender, then copy them into the game.
#
#   powershell -ExecutionPolicy Bypass -File blender\render_all.ps1            # everything (about 25 minutes)
#   powershell -ExecutionPolicy Bypass -File blender\render_all.ps1 -Only ace  # one of: oregon, sk8r, ace, hoss
#   ... -Only oregon -Cells "g:17"                                              # only these cells; the rest of the golfer's sheet is kept
#   ... -Only hoss -Cells "10,11"                                                # Hoss cells, rendered to ink-drafts\hoss-cells for checking only
#   ... -NoCopy                                                                # render into ink-drafts only, for checking first
#
# Sheets go to ink-drafts\sprites-ink (with *_preview.png contact sheets to look over), then
# the .webp sheets and m.png masks are copied to sprites-ink\, which the game loads.
#   oregon -> g0 s0 f0   (male model, PARK_LOOK=oregon)
#   sk8r   -> g1 s1 f1   (male model, PARK_LOOK=sk8r)
#   ace    -> g2 s2 f2   (female model, PARK_LOOK=ace)
#   hoss   -> kC0        (Quaternius Husky, recoloured)
# Models live next to this project: ..\models (Quaternius, CC0; see SOURCE.txt there).
param(
  [ValidateSet('all', 'oregon', 'sk8r', 'ace', 'hoss')][string]$Only = 'all',
  [string]$Cells = '',
  [switch]$NoCopy,
  [string]$Blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
)
$ErrorActionPreference = 'Stop'
$Game = Split-Path $PSScriptRoot -Parent
$Models = Join-Path (Split-Path $Game -Parent) 'models'
$Ubc = Join-Path $Models 'quaternius-ubc\Universal Base Characters[Standard]\Base Characters\Godot - UE'
$Husky = Join-Path $Models 'quaternius-animals\Husky.gltf'
$Drafts = Join-Path $Game 'ink-drafts\sprites-ink'
$Live = Join-Path $Game 'sprites-ink'

if (-not (Test-Path $Blender)) { throw "Blender not found at $Blender (pass -Blender <path to blender.exe>)" }

$jobs = @(
  @{ Name = 'oregon'; N = 0; Model = 'Superhero_Male_FullBody.gltf' },
  @{ Name = 'sk8r'; N = 1; Model = 'Superhero_Male_FullBody.gltf' },
  @{ Name = 'ace'; N = 2; Model = 'Superhero_Female_FullBody.gltf' }
)

function Invoke-Blender([string[]]$BlenderArgs) {
  $ErrorActionPreference = 'Continue'  # Blender writes harmless warnings (missing hair normal maps, deprecations) to stderr
  $out = & $Blender --background --factory-startup --python @BlenderArgs 2>&1 | ForEach-Object { "$_" }
  $bad = $out | Where-Object { $_ -cmatch 'Traceback|Error: ' }
  if ($LASTEXITCODE -ne 0 -or $bad -or -not ($out -match '^SHEET')) { $out | Select-Object -Last 25 | ForEach-Object { Write-Host "  $_" }; throw "Blender failed: $($BlenderArgs[0])" }
  $out | Where-Object { "$_" -match '^SHEET|^WROTE' } | ForEach-Object { Write-Host "  $_" }
}

foreach ($j in $jobs) {
  if ($Only -ne 'all' -and $Only -ne $j.Name) { continue }
  Write-Host "Rendering $($j.Name) (g$($j.N), s$($j.N), f$($j.N))..."
  $env:PARK_LOOK = $j.Name
  $a = @((Join-Path $PSScriptRoot 'make_sheets.py'), '--', (Join-Path $Ubc $j.Model), $Drafts, "$($j.N)")
  if ($Cells) { $a += $Cells }
  Invoke-Blender $a
  if (-not $NoCopy) { foreach ($k in 'g', 's', 'f') { foreach ($f in "$k$($j.N).webp", "$k$($j.N)m.png") { Copy-Item (Join-Path $Drafts $f) $Live -Force } } }
}

if ($Only -eq 'all' -or $Only -eq 'hoss') {
  Write-Host 'Rendering Hoss (kC0)...'
  if ($Cells) {
    # make_hoss_sheet.py leaves unrendered cells empty, so a few cells go to a check-only folder and are never copied
    $Check = Join-Path $Game 'ink-drafts\hoss-cells'
    Invoke-Blender @((Join-Path $PSScriptRoot 'make_hoss_sheet.py'), '--', $Husky, $Check, ($Cells -replace '^[a-zA-Z]+:', ''))
    Write-Host "  Hoss cells are in $Check\kC0_preview.png (only a whole-sheet render is copied to the game)."
  } else {
    Invoke-Blender @((Join-Path $PSScriptRoot 'make_hoss_sheet.py'), '--', $Husky, $Drafts)
    if (-not $NoCopy) { Copy-Item (Join-Path $Drafts 'kC0.webp'), (Join-Path $Drafts 'kC0m.png') $Live -Force }
  }
}
Remove-Item Env:PARK_LOOK -ErrorAction SilentlyContinue
if ($NoCopy -or ($Only -eq 'hoss' -and $Cells)) { Write-Host "Done. Nothing was copied to the game." } else { Write-Host "Done. Sheets copied to $Live." }
