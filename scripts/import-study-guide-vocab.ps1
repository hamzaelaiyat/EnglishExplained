param(
  [string]$Document = (Join-Path $PSScriptRoot '..\G10_B2_English_All_Units_Study_Guide_EnglishOnly.docx'),
  [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\public\data\vocab')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$resolvedDocument = (Resolve-Path -LiteralPath $Document).Path
$zip = [System.IO.Compression.ZipFile]::OpenRead($resolvedDocument)
try {
  $documentEntry = $zip.GetEntry('word/document.xml')
  if (-not $documentEntry) { throw 'The DOCX archive does not contain word/document.xml.' }
  $reader = [System.IO.StreamReader]::new($documentEntry.Open())
  try { $xmlText = $reader.ReadToEnd() } finally { $reader.Dispose() }
} finally { $zip.Dispose() }

$xml = [xml]::new()
$xml.LoadXml($xmlText)
$ns = [System.Xml.XmlNamespaceManager]::new($xml.NameTable)
$ns.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
$body = $xml.SelectSingleNode('//w:body', $ns)
if (-not $body) { throw 'Could not find the document body.' }

function Get-NodeText([System.Xml.XmlNode]$Node) {
  return (($Node.SelectNodes('.//w:t', $script:ns) | ForEach-Object { $_.InnerText }) -join ' ' -replace '\s+', ' ').Trim()
}

function Get-Cells([System.Xml.XmlNode]$Row) {
  return @($Row.SelectNodes('./w:tc', $script:ns) | ForEach-Object { Get-NodeText $_ })
}

function Get-UnitFromHeading([string]$Text, [string]$Style) {
  if ($Style -notmatch '^Heading[123]$') { return $null }
  if ($Text -match '(?i)\bunit\s*(\d+)\b') { return "Unit $($Matches[1])" }
  if ($Text -match '(?i)\bU(\d+)\b') { return "Unit $($Matches[1])" }
  return $null
}

function Get-TableMeaning([string[]]$Headers, [string[]]$Cells) {
  $meaningParts = [System.Collections.Generic.List[string]]::new()
  $pos = 'phrase'
  for ($i = 1; $i -lt $Cells.Count; $i++) {
    $header = if ($i -lt $Headers.Count) { $Headers[$i].ToLowerInvariant() } else { '' }
    if ($header -match 'source|page|locator') { continue }
    if ($Headers[0] -match '(?i)^base form\b') {
      if ($Cells[$i]) { $meaningParts.Add($Cells[$i]) }
      continue
    }
    if ($header -match 'part of speech|\bpos\b|\bform\b' -and $header -notmatch 'meaning|use') {
      if ($Cells[$i] -and $Cells[$i].Length -le 48) { $pos = $Cells[$i] }
      continue
    }
    if ($Cells[$i]) {
      if ($header -match 'part of speech|\bpos\b|\bform\b') {
        $posMatch = [regex]::Match($Cells[$i], '^(?i)(?:noun|verb|adjective|adverb|pronoun|preposition|conjunction|interjection|idiom|phrase|(?:n|v|adj|adv)(?:\s*/\s*(?:n|v|adj|adv))+|n(?:oun)?(?:\s*/\s*(?:v(?:erb)?|adj(?:ective)?|adv(?:erb)?))?|v(?:erb)?|adj(?:ective)?|adv(?:erb)?)(?=\b|\s*[,;/])')
        if ($posMatch.Success) { $pos = $posMatch.Value }
      }
      $meaningParts.Add($Cells[$i])
    }
  }
  if ($meaningParts.Count -eq 0) { return $null }
  return @{ pos = $pos; meaning = ($meaningParts -join ' ' -replace '\s+', ' ').Trim() }
}

$acceptedFirstHeaders = '(?i)^(word(?:\s|/|$)|term\b|entry\b|combination\b|phrasal verb\b|phrase\b|problem\b|base form\b|pattern\b)'
$groups = [ordered]@{}
$rawCount = 0
$skippedCount = 0
$currentUnit = 'Study Guide'
$currentSection = 'Study guide vocabulary'
$tableIndex = 0

foreach ($child in $body.ChildNodes) {
  if ($child.LocalName -eq 'p') {
    $text = Get-NodeText $child
    if (-not $text) { continue }
    $styleNode = $child.SelectSingleNode('./w:pPr/w:pStyle', $ns)
    $style = if ($styleNode) { $styleNode.GetAttribute('val', $ns.LookupNamespace('w')) } else { '' }
    if ($style -match '^Heading[123]$') {
      $newUnit = Get-UnitFromHeading $text $style
      if ($newUnit) { $currentUnit = $newUnit }
      elseif ($style -eq 'Heading1') { $currentUnit = 'Study Guide' }
      $currentSection = $text
    }
    continue
  }
  if ($child.LocalName -ne 'tbl') { continue }

  $rows = $child.SelectNodes('./w:tr', $ns)
  if ($rows.Count -lt 2) { $tableIndex++; continue }
  $headers = Get-Cells $rows[0]
  if ($headers.Count -eq 0 -or $headers[0] -notmatch $acceptedFirstHeaders) { $tableIndex++; continue }
  if ($headers[0] -match '(?i)^pattern\b' -and $currentSection -notmatch '(?i)preposition|phrasal|idiom|collocation|expression|language bank') { $tableIndex++; continue }

  foreach ($row in ($rows | Select-Object -Skip 1)) {
    $cells = Get-Cells $row
    if ($cells.Count -lt 2) { $skippedCount++; continue }
    $word = ($cells[0] -replace '\s+', ' ').Trim()
    if (-not $word -or $word.Length -gt 100 -or $word -match '^(?i)(answer|example|meaning|source|page)$') { $skippedCount++; continue }
    $parsed = Get-TableMeaning $headers $cells
    if (-not $parsed -or -not $parsed.meaning) { $skippedCount++; continue }

    $locator = ''
    for ($i = 1; $i -lt $headers.Count -and $i -lt $cells.Count; $i++) {
      if ($headers[$i] -match '(?i)source|page|locator' -and $cells[$i]) { $locator = $cells[$i]; break }
    }
    $source = "Study guide: $currentSection"
    if ($locator) { $source += "; $locator" }
    $key = "$($currentUnit.ToLowerInvariant())::$($word.ToLowerInvariant())"
    if (-not $groups.Contains($currentUnit)) { $groups[$currentUnit] = [ordered]@{} }
    $group = $groups[$currentUnit]
    if ($group.Contains($key)) {
      $existing = $group[$key]
      if ($existing.source -notlike "*$source*") { $existing.source += " • $source" }
      if ($parsed.meaning.Length -gt $existing.meaning.Length) { $existing.meaning = $parsed.meaning }
      continue
    }

    $rawCount++
    $slug = (($word.ToLowerInvariant() -replace '[^a-z0-9]+', '-') -replace '^-|-$', '')
    if ($slug.Length -gt 28) { $slug = $slug.Substring(0, 28).TrimEnd('-') }
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $digest = $sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($key)) } finally { $sha.Dispose() }
    $idSeed = [System.BitConverter]::ToString($digest).Replace('-', '').Substring(0, 10).ToLowerInvariant()
    $keywords = @([regex]::Split($parsed.meaning, '[^a-zA-Z]+') | Where-Object { $_.Length -gt 4 } | Select-Object -Unique -First 4)
    $group[$key] = [ordered]@{
      id = "sg-$idSeed-$slug"
      word = $word
      pos = $parsed.pos
      unit = $currentUnit
      source = $source
      meaning = $parsed.meaning
      keywords = $keywords
      b2Dialogue = @(@{ speaker = 'Nadia'; text = "In this context, '$word' means: $($parsed.meaning)" }, @{ speaker = 'Karim'; text = "That's a useful expression from $currentUnit." })
      b1Dialogue = @(@{ speaker = 'Nadia'; text = "What does '$word' mean?" }, @{ speaker = 'Karim'; text = $parsed.meaning })
    }
  }
  $tableIndex++
}

if ($groups.Count -eq 0) { throw 'No vocabulary tables were found; existing data was left unchanged.' }
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$manifestPath = Join-Path $OutputDirectory 'manifest.json'
$manifest = [System.Collections.Generic.List[object]]::new()
if (Test-Path -LiteralPath $manifestPath) {
  $parsedManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
  if ($parsedManifest -is [array] -and $parsedManifest.Count -gt 0 -and $parsedManifest[0].PSObject.Properties['value'] -and $parsedManifest[0].value -is [array]) {
    # Recover the legacy entries if a previous Windows PowerShell run wrapped them.
    $existingEntries = @($parsedManifest[0].value)
  } elseif ($parsedManifest -is [array]) {
    $existingEntries = @($parsedManifest)
  } elseif ($parsedManifest.PSObject.Properties['value'] -and $parsedManifest.value -is [array]) {
    # Windows PowerShell 5 can wrap a top-level JSON array in a value/count object.
    $existingEntries = @($parsedManifest.value)
  } else {
    $existingEntries = @($parsedManifest)
  }
  foreach ($entry in $existingEntries) {
    if ($entry.id -notlike 'study-guide-*') { $manifest.Add($entry) }
  }
}

$newEntriesTotal = 0
foreach ($unitName in $groups.Keys) {
  $items = @($groups[$unitName].Values)
  $unitSlug = if ($unitName -match '^Unit (\d+)$') { "unit$($Matches[1])" } else { 'supplementary' }
  $fileName = "study-guide-$unitSlug.json"
  $filePath = Join-Path $OutputDirectory $fileName
  $itemsJson = ConvertTo-Json -InputObject ([object[]]$items) -Depth 8
  [System.IO.File]::WriteAllText($filePath, $itemsJson, [System.Text.UTF8Encoding]::new($false))
  $manifest.Add([ordered]@{
    id = "study-guide-$unitSlug"
    label = if ($unitName -eq 'Study Guide') { 'Study Guide (Additional vocabulary)' } else { "$unitName (Full Study Guide)" }
    unit = $unitName
    source = 'G10 B2 English All Units Study Guide'
    count = $items.Count
    file = "/data/vocab/$fileName"
  })
  $newEntriesTotal += $items.Count
}

$manifestJson = ConvertTo-Json -InputObject ([object[]]$manifest.ToArray()) -Depth 6
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))
Write-Output "Imported $rawCount unique vocabulary entries from the DOCX into $($groups.Count) groups ($newEntriesTotal final entries). Skipped $skippedCount empty rows. Existing vocabulary manifest entries were preserved."
