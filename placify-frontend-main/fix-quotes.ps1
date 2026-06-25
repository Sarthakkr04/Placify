$files = @(
    "src\pages\UserManagement.jsx",
    "src\pages\EmailDashboard.jsx",
    "src\pages\EmailInbox.jsx",
    "src\pages\EmailDetail.jsx",
    "src\pages\EmailSourcesManagement.jsx",
    "src\pages\ResumeOptimizer.jsx"
)

foreach ($file in $files) {
    $fullPath = Join-Path $PSScriptRoot $file
    $content = Get-Content $fullPath -Raw

    # Fix: '${API_BASE_URL}/...' -> `${API_BASE_URL}/...`
    # Replace single-quoted strings containing ${API_BASE_URL} with backtick template literals
    $content = $content -replace "'(\`$\{API_BASE_URL\}[^']*)'", '`$1`'

    Set-Content $fullPath $content -NoNewline
    Write-Output "Fixed quotes: $file"
}

Write-Output "Quote fix done!"
