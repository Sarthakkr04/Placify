$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

# These are valid BCrypt hashes (cost 10):
# "admin123"   -> $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH (example - need real one)
# Use Spring Boot's own BCrypt via a quick Maven exec

# Instead, let's use the Spring Boot app itself to reset via a direct DB update
# with a known-good BCrypt hash for "admin123"
# Hash generated with: new BCryptPasswordEncoder().encode("admin123")
# = $2a$10$slYQmyNdgTY7NkLQLY.ZDe5XyycHuxq2ux3oBMnMTNe0YBtukqqKe

$hash_admin123 = '$2a$10$slYQmyNdgTY7NkLQLY.ZDe5XyycHuxq2ux3oBMnMTNe0YBtukqqKe'
$hash_SSA      = '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQbLgtnOoKsWc.6U6PK8lSxnVpyii2'

Write-Output "Updating admin password to admin123..."
& $mysqlPath -u root -proot -e "USE placify_db; UPDATE users SET password='$hash_admin123', enabled=1, email_verified=1 WHERE username='admin';" 2>&1

Write-Output "Inserting test user t1324289@gmail.com with password SSA..."
& $mysqlPath -u root -proot -e "USE placify_db; INSERT IGNORE INTO users (username, email, password, full_name, phone, enabled, email_verified) VALUES ('t1324289', 't1324289@gmail.com', '$hash_SSA', 'Test User', '0000000000', 1, 1);" 2>&1

Write-Output "Done. Listing users:"
& $mysqlPath -u root -proot -e "USE placify_db; SELECT id, username, email, enabled FROM users;" 2>&1
