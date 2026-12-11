# Makes PNG copies of the tab icon (public/favicon.svg) for browsers and
# phones that do not use SVG icons: a 32-pixel favicon and a 180-pixel icon
# for an iPhone home screen. Draws the same shapes as favicon.svg, so if you
# change one, change the other.
#
# Run with: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/make-icons.ps1
# It uses Windows' own image tools, like prepare-photos.ps1.

param([string]$OutDir = "$PSScriptRoot\..\public")

Add-Type -AssemblyName System.Drawing

$white = [System.Drawing.Color]::White
$black = [System.Drawing.Color]::FromArgb(0x14, 0x14, 0x14)
$red = [System.Drawing.Color]::FromArgb(0xB3, 0x12, 0x1F)

# A point on the 32 x 32 grid used by favicon.svg. (Points are made this way
# so that PowerShell never rounds 17.2 down to 17.)
function Pt([double]$x, [double]$y) { New-Object System.Drawing.PointF ([single]$x), ([single]$y) }

function New-Icon([int]$Size, [string]$Name) {
  $bitmap = New-Object System.Drawing.Bitmap $Size, $Size
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.ScaleTransform([single]($Size / 32), [single]($Size / 32))

  # The white plate.
  $g.Clear($white)

  # The black line just inside the edge.
  $pen = New-Object System.Drawing.Pen $black, ([single]2.5)
  $g.DrawRectangle($pen, [single]2.25, [single]2.25, [single]27.5, [single]27.5)

  # The red "P": the outer shape, then the hole in its bowl.
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath ([System.Drawing.Drawing2D.FillMode]::Alternate)
  $p.StartFigure()
  $p.AddLine((Pt 10 8), (Pt 17.2 8))
  $p.AddBezier((Pt 17.2 8), (Pt 21.1 8), (Pt 23.5 10.1), (Pt 23.5 13.6))
  $p.AddBezier((Pt 23.5 13.6), (Pt 23.5 17.1), (Pt 21.1 19.3), (Pt 17.2 19.3))
  $p.AddLine((Pt 17.2 19.3), (Pt 14.3 19.3))
  $p.AddLine((Pt 14.3 19.3), (Pt 14.3 24))
  $p.AddLine((Pt 14.3 24), (Pt 10 24))
  $p.CloseFigure()
  $p.StartFigure()
  $p.AddLine((Pt 14.3 11.5), (Pt 14.3 15.9))
  $p.AddLine((Pt 14.3 15.9), (Pt 17 15.9))
  $p.AddBezier((Pt 17 15.9), (Pt 18.4 15.9), (Pt 19.2 15.1), (Pt 19.2 13.7))
  $p.AddBezier((Pt 19.2 13.7), (Pt 19.2 12.3), (Pt 18.4 11.5), (Pt 17 11.5))
  $p.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush $red), $p)

  $g.Dispose()
  $path = Join-Path $OutDir $Name
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
  Write-Host "Made $path"
}

New-Icon 32 "favicon-32.png"
New-Icon 180 "apple-touch-icon.png"
