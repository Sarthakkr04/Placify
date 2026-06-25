$mysql = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

& $mysql -u root -proot placify_db -e "DELETE FROM email_verification_tokens WHERE user_id=(SELECT id FROM users WHERE email='0231ite069@niet.co.in');" 2>&1
& $mysql -u root -proot placify_db -e "DELETE FROM password_reset_tokens WHERE user_id=(SELECT id FROM users WHERE email='0231ite069@niet.co.in');" 2>&1
& $mysql -u root -proot placify_db -e "DELETE FROM user_roles WHERE user_id=(SELECT id FROM users WHERE email='0231ite069@niet.co.in');" 2>&1
& $mysql -u root -proot placify_db -e "DELETE FROM users WHERE email='0231ite069@niet.co.in';" 2>&1
& $mysql -u root -proot placify_db -e "SELECT COUNT(*) as remaining FROM users WHERE email='0231ite069@niet.co.in';" 2>&1
Write-Output "Done"
