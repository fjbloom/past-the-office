# Makes the two grey strips of Rocque's 1746 map used in the header and footer.
#
# The source scan: "John Rocque's map of London and Westminster, 1746 low res.jpg"
# on Wikimedia Commons, from the Library of Congress (item 76696823), marked
# public domain. It is kept outside the project, in
# Pictures\past-the-office-rocque\, because it is large (5.9 MB).
#
# Run with: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-rocque.ps1
# It uses Windows' own image tools, like prepare-photos.ps1.

param(
  [string]$Source = "$env:USERPROFILE\Pictures\past-the-office-rocque\rocque-1746-composite-low-res.jpg",
  [string]$OutDir = "$PSScriptRoot\..\public\images\rocque"
)

Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null

# The areas to cut out, in pixels of the 6048 x 3164 scan.
$crops = @(
  @{ Name = "rocque-city.jpg";  X = 2400; Y = 800;  W = 1750; H = 480 }  # the City: St Paul's, Cheapside, Guildhall
  @{ Name = "rocque-river.jpg"; X = 3175; Y = 1300; W = 1510; H = 350 }  # the river by the Tower
)

# A colour matrix that turns colours into greys.
$grey = New-Object System.Drawing.Imaging.ColorMatrix
$grey.Matrix00 = 0.30; $grey.Matrix01 = 0.30; $grey.Matrix02 = 0.30
$grey.Matrix10 = 0.59; $grey.Matrix11 = 0.59; $grey.Matrix12 = 0.59
$grey.Matrix20 = 0.11; $grey.Matrix21 = 0.11; $grey.Matrix22 = 0.11
$grey.Matrix33 = 1; $grey.Matrix44 = 1
$attributes = New-Object System.Drawing.Imaging.ImageAttributes
$attributes.SetColorMatrix($grey)

$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$quality = New-Object System.Drawing.Imaging.EncoderParameters 1
$quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]72)

$scan = [System.Drawing.Image]::FromFile((Resolve-Path $Source))
try {
  foreach ($c in $crops) {
    $out = New-Object System.Drawing.Bitmap $c.W, $c.H
    $g = [System.Drawing.Graphics]::FromImage($out)
    $target = New-Object System.Drawing.Rectangle 0, 0, $c.W, $c.H
    $g.DrawImage($scan, $target, $c.X, $c.Y, $c.W, $c.H, [System.Drawing.GraphicsUnit]::Pixel, $attributes)
    $g.Dispose()
    $path = Join-Path $OutDir $c.Name
    $out.Save($path, $jpeg, $quality)
    $out.Dispose()
    Write-Host "Made $path"
  }
} finally {
  $scan.Dispose()
}
