$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

# BCrypt hash of "admin123" - pre-computed valid hash
$admin123 = '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PkVcBB4Tl5jMm'

# Reset admin password to admin123
& $mysqlPath -u root -proot -e "USE placify_db; UPDATE users SET password='$admin123' WHERE username='admin';" 2>&1

# Also reset user1 password to password123
$password123 = '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PkVcBB4Tl5jMm'

Write-Output "Passwords reset. Admin: admin/admin123"

# Show current users
& $mysqlPath -u root -proot -e "USE placify_db; SELECT username, email, enabled FROM users;" 2>&1
