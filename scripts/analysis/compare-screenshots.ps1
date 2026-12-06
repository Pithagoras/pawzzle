param(
  [Parameter(Mandatory)] [string] $Marked,
  [Parameter(Mandatory)] [string] $Clean,
  [int[]] $Confirmed = @(),
  [int] $Size = 10,
  [int] $CenterX = 54,
  [int] $CenterY = 533,
  [int] $Pitch = 70
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$first = [Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Marked).Path)
$second = [Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Clean).Path)
function ColorDistance($a, $b) {
  [math]::Max([math]::Abs([int]$a.R - $b.R), [math]::Max([math]::Abs([int]$a.G - $b.G), [math]::Abs([int]$a.B - $b.B)))
}
try {
  if ($first.Size -ne $second.Size) { throw 'I raster devono condividere la stessa geometria' }
  $palette = [Collections.Generic.List[Drawing.Color]]::new()
  $regions = [Collections.Generic.List[int]]::new()
  $manual = [Collections.Generic.List[int]]::new()
  $doubt = [Collections.Generic.List[string]]::new()
  for ($index = 0; $index -lt $Size * $Size; $index++) {
    $row = [int][math]::Floor($index / $Size)
    $column = $index % $Size
    $x = $CenterX + $Pitch * $column
    $y = $CenterY + $Pitch * $row
    $base = $second.GetPixel($x, $y)
    $id = -1
    for ($i = 0; $i -lt $palette.Count; $i++) {
      if ((ColorDistance $base $palette[$i]) -le 12) { $id = $i; break }
    }
    if ($id -lt 0) { $id = $palette.Count; $palette.Add($base) }
    $regions.Add($id)
    $votes = 0
    foreach ($dx in @(-24,24)) {
      foreach ($dy in @(-14,14)) {
        if ((ColorDistance ($first.GetPixel($x+$dx,$y+$dy)) $base) -le 18) { $votes++ }
      }
    }
    if ($votes -lt 3) { $doubt.Add(('{0},{1}' -f ($row+1), ($column+1))) }
    if ($index -in $Confirmed) { continue }
    $white = 0
    foreach ($dx in @(-12,-8,0,8,12)) {
      foreach ($dy in @(-12,-8,0,8,12)) {
        $pixel = $first.GetPixel($x+$dx,$y+$dy)
        if ($pixel.R -ge 242 -and $pixel.G -ge 242 -and $pixel.B -ge 242) { $white++ }
      }
    }
    if ($white -ge 6) { $manual.Add($index) }
  }
  if ($palette.Count -ne $Size -or $doubt.Count) {
    throw "Ricostruzione non confermata. Regioni: $($palette.Count). Celle dubbie: $($doubt -join ' ')"
  }
  $cli = Join-Path $PSScriptRoot '../analyze-puzzle-complexity.js'
  @{size=$Size;regions=$regions;confirmed=$Confirmed;manual=$manual} |
    ConvertTo-Json -Compress | node $cli reference
  if ($LASTEXITCODE -ne 0) { throw 'Analisi comparativa interrotta' }
} finally {
  $first.Dispose()
  $second.Dispose()
}
