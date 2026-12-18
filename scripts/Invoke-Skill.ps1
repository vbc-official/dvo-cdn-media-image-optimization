<#
.SYNOPSIS
PowerShell runner for standalone skill repository dvo-cdn-media-image-optimization.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dvo-cdn-media-image-optimization'
)

$ErrorActionPreference = 'Stop'
$SkillId = '147'
$SkillSlug = 'dvo-cdn-media-image-optimization'
$RepoUrl = 'https://github.com/vbc-official/dvo-cdn-media-image-optimization.git'

$RequiredInputs = @(
    @{ Field = 'Origin & CDN Stack'; Detail = 'Object storage (S3/R2/GCS) and CDN/Transformer (Cloudflare Images, CloudFront+Lambda, Imgproxy).' },
    @{ Field = 'Target Breakpoints & Formats'; Detail = 'Responsive widths (e.g., 320, 640, 1024, 1600), quality targets, and AVIF/WebP support.' },
    @{ Field = 'Security & Abuse Controls'; Detail = 'Allowed source domains, max width/height, and HMAC URL signing if public.' },
    @{ Field = 'Cache Policy'; Detail = 'Edge TTL, browser TTL, and stale-while-revalidate rules.' }
)
$Checklist = @(
    'Edge/CDN image transform config with width allowlist or HMAC signing',
    'Normalized CDN cache key configuration supporting AVIF/WebP',
    'Immutable Cache-Control headers and EXIF stripping enabled',
    'Verified payload size reduction and cache HIT headers across formats'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Automated Edge Image Resizing, AVIF/WebP, and CDN Cache Keys'
            Category = 'Cloud, DevOps & Platform'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
