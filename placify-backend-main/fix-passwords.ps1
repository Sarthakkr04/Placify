# BCrypt hash of "admin123"
$admin123Hash = '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH'

# Generate proper BCrypt hash using Spring's BCryptPasswordEncoder equivalent
# We'll use a known BCrypt hash for "admin123" - $2a$10$...
# Let's just update via a Java snippet or use mysql directly

$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

# Check if MySQL 8.0 exists, else try other versions
if (-not (Test-Path $mysqlPath)) {
    $mysqlPath = (Get-ChildItem "C:\Program Files\MySQL" -Recurse -Filter "mysql.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
}

if ($mysqlPath) {
    Write-Output "Found MySQL at: $mysqlPath"
    # List users
    & $mysqlPath -u root -proot -e "USE placify_db; SELECT id, username, email, enabled, email_verified FROM users;" 2>&1
} else {
    Write-Output "MySQL not found in Program Files"
    # Try PATH
    & mysql -u root -proot -e "USE placify_db; SELECT id, username, email, enabled, email_verified FROM users;" 2>&1
}
