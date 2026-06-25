$files = @(
    "src\pages\UserManagement.jsx",
    "src\pages\EmailDashboard.jsx",
    "src\pages\EmailInbox.jsx",
    "src\pages\EmailDetail.jsx",
    "src\pages\EmailSourcesManagement.jsx",
    "src\pages\ResumeOptimizer.jsx"
)

$importLine = "import { API_BASE_URL } from '../api/config';"
$oldUrl = "http://localhost:8081"
$newUrl = "`${API_BASE_URL}"

foreach ($file in $files) {
    $fullPath = Join-Path $PSScriptRoot $file
    $content = Get-Content $fullPath -Raw

    # Add import if not already present
    if ($content -notmatch "from '../api/config'") {
        $content = $content -replace "(import axios from 'axios';)", "`$1`nimport { API_BASE_URL } from '../api/config';"
    }

    # Replace all hardcoded URLs
    $content = $content -replace [regex]::Escape($oldUrl), $newUrl

    Set-Content $fullPath $content -NoNewline
    Write-Output "Fixed: $file"
}

Write-Output "All done!"
