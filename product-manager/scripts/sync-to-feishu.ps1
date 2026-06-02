param(
    [string]$MarkdownFile,
    [string]$Token,
    [string]$DocId
)

$md = Get-Content $MarkdownFile -Raw
$token = $Token
$docId = $DocId

function Invoke-FeishuApi($method, $uri, $body) {
    $params = @{
        Method = $method
        Uri = $uri
        Headers = @{ Authorization = "Bearer $token" }
        ContentType = "application/json"
    }
    if ($body) { $params.Body = ($body | ConvertTo-Json -Depth 10) }
    return Invoke-RestMethod @params
}

function Convert-MdToBlocks($mdContent) {
    $lines = $mdContent -split "`n"
    $blocks = @()
    $currentCodeBlock = $null
    
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        
        # Handle code blocks
        if ($trimmed -match '^```') {
            if ($currentCodeBlock -ne $null) {
                $currentCodeBlock += "`n"
                continue
            }
            if ($currentCodeBlock -eq $null) {
                $currentCodeBlock = ""
                continue
            }
        }
        
        if ($currentCodeBlock -ne $null) {
            $currentCodeBlock += $line + "`n"
            continue
        }
        
        # Empty line - skip
        if ([string]::IsNullOrEmpty($trimmed)) { continue }
        
        # Heading detection
        if ($trimmed -match '^#{4}\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "h4"; content = $matches[1] }
        }
        elseif ($trimmed -match '^#{3}\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "h3"; content = $matches[1] }
        }
        elseif ($trimmed -match '^#{2}\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "h2"; content = $matches[1] }
        }
        elseif ($trimmed -match '^#{1}\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "h1"; content = $matches[1] }
        }
        # Bullet list
        elseif ($trimmed -match '^-\s+(.*)' -or $trimmed -match '^\*\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "bullet"; content = $matches[1] }
        }
        # Numbered list
        elseif ($trimmed -match '^\d+\.\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "ordered"; content = $matches[1] }
        }
        # Table row (skip for now as not supported)
        elseif ($trimmed -match '^\|.*\|$') {
            # skip table lines
        }
        # Horizontal rule (separator)
        elseif ($trimmed -match '^---$' -or $trimmed -match '^\*\*\*$') {
            $blocks += [PSCustomObject]@{ type = "hr"; content = "" }
        }
        # Blockquote
        elseif ($trimmed -match '^>\s+(.*)') {
            $blocks += [PSCustomObject]@{ type = "quote"; content = $matches[1] }
        }
        # Regular paragraph
        else {
            $blocks += [PSCustomObject]@{ type = "text"; content = $trimmed }
        }
    }
    
    return $blocks
}

function BlockToFeishu($block) {
    $blockTypeMap = @{
        "h1" = 3
        "h2" = 4
        "h3" = 5
        "h4" = 6
        "text" = 2
        "bullet" = 12
        "ordered" = 13
        "quote" = 15
        "hr" = 22
    }
    
    $typeNameMap = @{
        "h1" = "heading1"
        "h2" = "heading2"
        "h3" = "heading3"
        "h4" = "heading4"
        "text" = "text"
        "bullet" = "bullet"
        "ordered" = "ordered"
        "quote" = "quote"
        "hr" = "hr"
    }
    
    $bt = $blockTypeMap[$block.type]
    $tn = $typeNameMap[$block.type]
    
    $content = $block.content
    
    # Handle bold markers
    $elements = @()
    while ($content -match '\*\*(.+?)\*\*') {
        $before = $content.Substring(0, $match.Index)
        $boldText = $matches[1]
        $after = $content.Substring($match.Index + $match.Length)
        
        if ($before) {
            $elements += @{ text_run = @{ content = $before } }
        }
        $elements += @{ text_run = @{ content = $boldText; text_element_style = @{ bold = $true } } }
        $content = $after
    }
    
    if ($content -or $elements.Count -eq 0) {
        if ($elements.Count -gt 0 -and $content) {
            $elements += @{ text_run = @{ content = $content } }
        } elseif ($elements.Count -eq 0) {
            $elements += @{ text_run = @{ content = $block.content } }
        }
    }
    
    if ($tn -eq "hr") {
        return @{ block_type = 22; hr = @{} }
    }
    
    $feishuBlock = @{
        block_type = $bt
        "$tn" = @{
            elements = $elements
            style = @{}
        }
    }
    
    return $feishuBlock
}

$blocks = Convert-MdToBlocks -mdContent $md
Write-Host "Total blocks to create: $($blocks.Count)"

# Batch create blocks (max 50 per call)
$batchSize = 50
$allBlocksOut = @{}
$totalSuccess = 0

for ($i = 0; $i -lt $blocks.Count; $i += $batchSize) {
    $batch = $blocks[$i..([Math]::Min($i + $batchSize - 1, $blocks.Count - 1))]
    $feishuBlocks = $batch | ForEach-Object { BlockToFeishu -block $_ }
    
    $body = @{
        children = @($feishuBlocks)
        index = -1
    }
    
    Write-Host "Sending batch $([Math]::Floor($i/$batchSize)+1), blocks $i-$($i+$feishuBlocks.Count-1)..."
    
    try {
        $response = Invoke-FeishuApi -method POST -uri "https://open.feishu.cn/open-apis/docx/v1/documents/$docId/blocks/$docId/children" -body $body
        if ($response.code -eq 0) {
            Write-Host "  ✓ Batch successful"
            $totalSuccess += $feishuBlocks.Count
        } else {
            Write-Host "  ✗ Error: $($response.msg)"
            # Try to create one by one for error handling
            foreach ($fb in $feishuBlocks) {
                try {
                    $sb = @{ children = @($fb); index = -1 }
                    $r = Invoke-FeishuApi -method POST -uri "https://open.feishu.cn/open-apis/docx/v1/documents/$docId/blocks/$docId/children" -body $sb
                    if ($r.code -eq 0) { $totalSuccess++ } else { Write-Host "  ✗ Block error: $($r.msg) - $($fb)" }
                } catch { Write-Host "  ✗ Exception: $_" }
            }
        }
    } catch {
        Write-Host "  ✗ Batch failed: $_"
    }
}

Write-Host "`nDone! Created $totalSuccess / $($blocks.Count) blocks"
