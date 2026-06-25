# Download the Maven Central certificate and import it into JDK 21 truststore
$javaHome = "C:\Program Files\Java\jdk-21"
$keytool = "$javaHome\bin\keytool.exe"
$truststore = "$javaHome\lib\security\cacerts"

# Export the cert from Windows store and import into JDK truststore
$cert = [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12

# Use openssl-style approach via .NET to grab the cert
Add-Type @"
using System;
using System.Net;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;
using System.IO;

public class CertGrabber {
    public static void SaveCert(string host, int port, string outFile) {
        ServicePointManager.ServerCertificateValidationCallback = (s, c, ch, e) => true;
        var client = new System.Net.Sockets.TcpClient(host, port);
        var ssl = new SslStream(client.GetStream(), false, (s, c, ch, e) => true);
        ssl.AuthenticateAsClient(host);
        var cert = new X509Certificate2(ssl.RemoteCertificate);
        File.WriteAllBytes(outFile, cert.Export(X509ContentType.Cert));
        ssl.Close();
        client.Close();
    }
}
"@

$certFile = "$env:TEMP\maven-central.cer"
[CertGrabber]::SaveCert("repo.maven.apache.org", 443, $certFile)
Write-Output "Certificate saved to $certFile"

# Import into JDK truststore (password is 'changeit' by default)
& $keytool -import -trustcacerts -keystore $truststore -storepass changeit -noprompt -alias "maven-central" -file $certFile 2>&1
Write-Output "Certificate imported into JDK truststore"
