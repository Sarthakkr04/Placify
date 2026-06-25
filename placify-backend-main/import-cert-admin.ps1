$javaHome = "C:\Program Files\Java\jdk-21"
$keytool = "$javaHome\bin\keytool.exe"
$certFile = "$env:TEMP\maven-central.cer"

# Import into JDK truststore using -cacerts flag (JDK 9+)
& $keytool -import -cacerts -storepass changeit -noprompt -alias "maven-central" -file $certFile 2>&1
Write-Output "Done"
