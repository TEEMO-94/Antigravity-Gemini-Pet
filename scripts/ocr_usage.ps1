param(
  [string]$Mode = "stdin",
  [string]$ImagePath = ""
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataWriter, Windows.Storage.Streams, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function AwaitOp($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}

function Load-Bitmap {
  if ($Mode -eq "stdin") {
    $b64 = [Console]::In.ReadToEnd().Trim()
    if (-not $b64) { throw "EMPTY_STDIN_IMAGE" }
    $raw = [Convert]::FromBase64String($b64)
    $msIn = New-Object System.IO.MemoryStream(,$raw)
    $bmp = New-Object System.Drawing.Bitmap($msIn)
    return $bmp
  }
  if ($Mode -eq "file" -and $ImagePath -and (Test-Path $ImagePath)) {
    return New-Object System.Drawing.Bitmap($ImagePath)
  }
  if ($Mode -eq "clipboard") {
    $img = [System.Windows.Forms.Clipboard]::GetImage()
    if (-not $img) { throw "NO_CLIPBOARD_IMAGE" }
    return New-Object System.Drawing.Bitmap($img)
  }
  # Fallback screen capture (no C# compile delay)
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp = New-Object System.Drawing.Bitmap($bounds.Width, $bounds.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
  $g.Dispose()
  return $bmp
}

function Parse-ResetHours([string]$text) {
  $t = ($text -replace "\s+", " ")
  # Normalize OCR digit confusions like "IOh" -> "10h", "lh" -> "1h", "53T" -> "53m"
  $t = [regex]::Replace($t, "(?<=\b|\s)([Iil|]+)([Oo0]?)([dhm])\b", {
    param($m)
    ($m.Groups[1].Value -replace "[Iil|]", "1") + ($m.Groups[2].Value -replace "[Oo]", "0") + $m.Groups[3].Value
  })
  $t = [regex]::Replace($t, "(\d+\s*h\s+)(\d+)[TnrM]\b", '$1$2m')
  $days = 0.0; $hrs = 0.0; $mins = 0.0; $found = $false
  if ($t -match "(\d+)\s*(?:d\b|\u5929)") { $days = [double]$Matches[1]; $found = $true }
  if ($t -match "(\d+)\s*(?:h\b|\u5c0f?\u65f6)") { $hrs = [double]$Matches[1]; $found = $true }
  if ($t -match "(\d+)\s*(?:m\b|\u5206\u949f?)") { $mins = [double]$Matches[1]; $found = $true }
  if (-not $found) { return $null }
  return [Math]::Round($days * 24.0 + $hrs + ($mins / 60.0), 4)
}

function Get-OcrEngine([bool]$preferEnglish = $false) {
  if ($preferEnglish) {
    $enLang = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Where-Object { $_.LanguageTag -like "en-*" } | Select-Object -First 1
    if ($enLang) {
      $eng = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($enLang)
      if ($eng) { return $eng }
    }
  }
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
  if (-not $engine) {
    $anyEn = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Where-Object { $_.LanguageTag -like "en-*" } | Select-Object -First 1
    if ($anyEn) { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($anyEn) }
  }
  if (-not $engine) { throw "OCR_ENGINE_UNAVAILABLE" }
  return $engine
}

function Run-OcrOnBitmap([System.Drawing.Bitmap]$srcBmp, [double]$scaleFactor, [bool]$preferEnglish = $false) {
  $bmp = $srcBmp
  $disposeLocal = $false
  if ($scaleFactor -gt 1.01) {
    $maxDim = [Math]::Max($srcBmp.Width, $srcBmp.Height)
    $effScale = [Math]::Min($scaleFactor, 6000.0 / [Math]::Max(1, $maxDim))
    if ($effScale -gt 1.01) {
      $nw = [int][Math]::Round($srcBmp.Width * $effScale)
      $nh = [int][Math]::Round($srcBmp.Height * $effScale)
      $up = New-Object System.Drawing.Bitmap($nw, $nh, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      $g2 = [System.Drawing.Graphics]::FromImage($up)
      $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g2.DrawImage($srcBmp, 0, 0, $nw, $nh)
      $g2.Dispose()
      $bmp = $up
      $disposeLocal = $true
    }
  }

  $ms = New-Object System.IO.MemoryStream
  $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  $bytes = $ms.ToArray()
  $ms.Dispose()
  if ($disposeLocal) { $bmp.Dispose() }

  $ras = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  $writer = New-Object Windows.Storage.Streams.DataWriter($ras)
  $writer.WriteBytes($bytes)
  $null = AwaitOp ($writer.StoreAsync()) ([UInt32])
  $writer.DetachStream() | Out-Null
  $ras.Seek(0)

  $decoder = AwaitOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $softBmp = AwaitOp ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])

  $engine = Get-OcrEngine $preferEnglish

  $ocrRes = AwaitOp ($engine.RecognizeAsync($softBmp)) ([Windows.Media.Ocr.OcrResult])
  $items = @()
  foreach ($ln in $ocrRes.Lines) {
    if ($ln.Words.Count -eq 0) { continue }
    $minY = 999999.0; $maxY = 0.0; $minX = 999999.0
    foreach ($w in $ln.Words) {
      $br = $w.BoundingRect
      if ($br.Y -lt $minY) { $minY = $br.Y }
      if (($br.Y + $br.Height) -gt $maxY) { $maxY = $br.Y + $br.Height }
      if ($br.X -lt $minX) { $minX = $br.X }
    }
    $norm = ($ln.Text -replace [char]0xFF05, "%")
    $norm = [regex]::Replace($norm, "(?<=\d)\s+(?=\d+\s*%)", "")
    $norm = $norm -replace "\s+%", "%"
    $items += [PSCustomObject]@{
      Text = $norm.Trim()
      Y = ($minY + $maxY) / 2.0
      H = [Math]::Max(12.0, ($maxY - $minY))
      X = $minX
    }
  }
  return $items
}

function Extract-PctValue([string]$text) {
  if ($text -match "(\d{1,3})\s*%") {
    $v = [int]$Matches[1]
    if ($v -ge 0 -and $v -le 100) { return $v }
  }
  return $null
}

function Try-ParseUsage($items) {
  # Find all "Gemini Models" / "Gemini 模型" headers (prefer bottom-most in case chat text mentions it above!)
  $gemCands = @($items | Where-Object { $_.Text -match "Gemini\s*(Mode[lI1|]s?|\u6a21\u578b)" } | Sort-Object Y -Descending)
  if ($gemCands.Count -eq 0) {
    $gemCands = @($items | Where-Object { $_.Text -match "^(Usage|\u7528\s*\u91cf|\u538d\s*\u91cf)$" } | Sort-Object Y -Descending)
  }
  if ($gemCands.Count -eq 0) { return $null }

  foreach ($gemItem in $gemCands) {
    $lh = $gemItem.H
    $colTol = [Math]::Max(80.0, $lh * 5.5)
    $claudeItem = $items | Where-Object {
      $_.Text -match "Claude\s*(and|\u548c|\u4e0e|&)\s*GPT" -and $_.Y -gt ($gemItem.Y + $lh * 1.5) -and [Math]::Abs($_.X - $gemItem.X) -lt $colTol
    } | Sort-Object Y | Select-Object -First 1

    $yMin = $gemItem.Y - ($lh * 0.6)
    $yMax = if ($claudeItem) { $claudeItem.Y - 3 } else { $gemItem.Y + ($lh * 18.0) }
    $xMin = $gemItem.X - ($lh * 2.5)
    $xMax = $gemItem.X + [Math]::Max(750.0, $lh * 45.0)

    $secItems = @($items | Where-Object { $_.Y -ge $yMin -and $_.Y -le $yMax -and $_.X -ge $xMin -and $_.X -le $xMax } | Sort-Object Y, X)

    $weekLbl = $secItems | Where-Object { $_.Text -match "Week[lI1|]y\s*[lI1|]?[iI1l]?mit|\u6bcf\u5468|\u672c\u5468|\u5468\u9650" } | Select-Object -First 1
    $fiveLbl = $secItems | Where-Object { $_.Text -match "5\s*[hH]\s*[lI1|]?[iI1l]?mit|5\s*\u5c0f\u65f6" } | Select-Object -First 1
    # Accept English ("85% left"), Chinese ("剩余 77%", OCR-clipped "余 77% O"), or standalone ("77%")
    $pctItems = @($secItems | Where-Object { $null -ne (Extract-PctValue $_.Text) })
    $resetItems = @($secItems | Where-Object { $_.Text -match "Resets?\s*[iI1l]n\s+|\u91cd\u7f6e" })

    $remWeekPct = $null; $resetWeekHrs = $null
    $rem5hPct = $null; $reset5hHrs = $null

    if ($weekLbl) {
      $yTol = [Math]::Max(32.0, $weekLbl.H * 2.4)
      $rTol = [Math]::Max(68.0, $weekLbl.H * 4.5)
      $bestPct = $pctItems | Where-Object { [Math]::Abs($_.Y - $weekLbl.Y) -lt $yTol } | Sort-Object { [Math]::Abs($_.Y - $weekLbl.Y) } | Select-Object -First 1
      if ($bestPct) { $remWeekPct = Extract-PctValue $bestPct.Text }
      $bestRst = $resetItems | Where-Object { $_.Y -ge ($weekLbl.Y - 6) -and ($_.Y - $weekLbl.Y) -lt $rTol } | Sort-Object { $_.Y - $weekLbl.Y } | Select-Object -First 1
      if ($bestRst) { $resetWeekHrs = Parse-ResetHours $bestRst.Text }
    }

    if ($fiveLbl) {
      $yTol = [Math]::Max(32.0, $fiveLbl.H * 2.4)
      $rTol = [Math]::Max(68.0, $fiveLbl.H * 4.5)
      $bestPct = $pctItems | Where-Object { [Math]::Abs($_.Y - $fiveLbl.Y) -lt $yTol } | Sort-Object { [Math]::Abs($_.Y - $fiveLbl.Y) } | Select-Object -First 1
      if ($bestPct) { $rem5hPct = Extract-PctValue $bestPct.Text }
      $bestRst = $resetItems | Where-Object { $_.Y -ge ($fiveLbl.Y - 6) -and ($_.Y - $fiveLbl.Y) -lt $rTol } | Sort-Object { $_.Y - $fiveLbl.Y } | Select-Object -First 1
      if ($bestRst) { $reset5hHrs = Parse-ResetHours $bestRst.Text }
    }

    if ($null -ne $rem5hPct -or $null -ne $remWeekPct) {
      return @{
        ok = $true
        rem5hPct = $rem5hPct
        reset5hHours = $reset5hHrs
        remWeekPct = $remWeekPct
        resetWeekHours = $resetWeekHrs
      }
    }
  }
  return $null
}

function Merge-Parsed($a, $b) {
  if (-not $a) { return $b }
  if (-not $b) { return $a }
  return @{
    ok = $true
    rem5hPct = if ($null -ne $a.rem5hPct) { $a.rem5hPct } else { $b.rem5hPct }
    reset5hHours = if ($null -ne $a.reset5hHours) { $a.reset5hHours } else { $b.reset5hHours }
    remWeekPct = if ($null -ne $a.remWeekPct) { $a.remWeekPct } else { $b.remWeekPct }
    resetWeekHours = if ($null -ne $a.resetWeekHours) { $a.resetWeekHours } else { $b.resetWeekHours }
  }
}

function Is-Complete($p) {
  return ($null -ne $p -and $null -ne $p.rem5hPct -and $null -ne $p.remWeekPct)
}

try {
  $bmp = Load-Bitmap
  # Pass 1: upscale 2x for small images, 1.5x for medium, 1.0x for native 4K
  $scale1 = if ($bmp.Width -lt 1500) { 2.0 } elseif ($bmp.Width -lt 2600) { 1.5 } else { 1.0 }
  $items = Run-OcrOnBitmap $bmp $scale1 $false
  $parsed = Try-ParseUsage $items

  # Pass 2: if missing either 5h or Weekly pct (e.g. zh-CN OCR read "77%" as Chinese char), try English OCR at same scale!
  if (-not (Is-Complete $parsed)) {
    $itemsEn = Run-OcrOnBitmap $bmp $scale1 $true
    $parsed = Merge-Parsed $parsed (Try-ParseUsage $itemsEn)
    if ($itemsEn.Count -gt $items.Count) { $items = $itemsEn }
  }

  # Pass 3: if still incomplete on small/medium image, try native 1.0x (avoids bicubic artifacting like 77 -> char)
  if (-not (Is-Complete $parsed) -and $scale1 -gt 1.01) {
    $items1x = Run-OcrOnBitmap $bmp 1.0 $false
    $parsed = Merge-Parsed $parsed (Try-ParseUsage $items1x)
  }

  # Pass 4: if still incomplete on wide 4K capture, try 1.5x upscale on bottom-left 78% crop (both profile & en-*)
  if (-not (Is-Complete $parsed) -and $bmp.Width -ge 2000) {
    $cw = [int]([Math]::Floor($bmp.Width * 0.78))
    $ch = [int]([Math]::Floor($bmp.Height * 0.85))
    $cy = $bmp.Height - $ch
    $crop = $bmp.Clone((New-Object System.Drawing.Rectangle(0, $cy, $cw, $ch)), $bmp.PixelFormat)
    $items2 = Run-OcrOnBitmap $crop 1.5 $false
    $parsed = Merge-Parsed $parsed (Try-ParseUsage $items2)
    if (-not (Is-Complete $parsed)) {
      $items2En = Run-OcrOnBitmap $crop 1.5 $true
      $parsed = Merge-Parsed $parsed (Try-ParseUsage $items2En)
    }
    $crop.Dispose()
  }
  $bmp.Dispose()

  if ($parsed) {
    Write-Output ($parsed | ConvertTo-Json -Compress)
  } else {
    Write-Output (@{ ok = $false; error = "USAGE_NOT_FOUND"; rawCount = $items.Count } | ConvertTo-Json -Compress)
  }
} catch {
  Write-Output (@{ ok = $false; error = $_.Exception.Message } | ConvertTo-Json -Compress)
}
