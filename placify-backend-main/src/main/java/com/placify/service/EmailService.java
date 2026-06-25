package com.placify.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.mail.from.name:Placify}")
    private String fromName;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    // ─── Public API ──────────────────────────────────────────────────────────

    /**
     * Send email verification OTP to a newly registered user.
     */
    public void sendEmailVerificationOtp(String toEmail, String otp, String userName) {
        String subject = "Verify Your Email - Placify";
        String html = buildVerificationOtpHtml(otp, userName);
        send(toEmail, subject, html, "email verification OTP");
    }

    /**
     * Send password reset OTP.
     */
    public void sendPasswordResetOtp(String toEmail, String otp) {
        String subject = "Password Reset OTP - Placify";
        String html = buildPasswordResetOtpHtml(otp);
        send(toEmail, subject, html, "password reset OTP");
    }

    // ─── Internal ────────────────────────────────────────────────────────────

    private void send(String toEmail, String subject, String htmlBody, String emailType) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true); // true = HTML

            mailSender.send(message);
            logger.info("{} sent successfully to: {}", emailType, toEmail);

        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            logger.error("Failed to send {} to {}: {}", emailType, toEmail, e.getMessage());
            throw new EmailSendException("Failed to send " + emailType, e);
        } catch (Exception e) {
            logger.error("Unexpected error sending {} to {}: {}", emailType, toEmail, e.getMessage());
            throw new EmailSendException("Failed to send " + emailType, e);
        }
    }

    // ─── HTML Templates ──────────────────────────────────────────────────────

    private String buildVerificationOtpHtml(String otp, String userName) {
        String displayName = (userName != null && !userName.trim().isEmpty()) ? userName : "there";
        return "<!DOCTYPE html><html><head><meta charset='UTF-8'>" +
            "<style>" +
            "  body{font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;}" +
            "  .wrap{max-width:600px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);}" +
            "  .head{background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;padding:40px 30px;text-align:center;}" +
            "  .head h1{margin:0;font-size:28px;}" +
            "  .body{padding:35px 30px;}" +
            "  .otp-box{background:#f8f5ff;border:3px dashed #667eea;border-radius:12px;padding:25px;text-align:center;margin:30px 0;}" +
            "  .otp{font-size:42px;font-weight:bold;color:#667eea;letter-spacing:10px;margin:8px 0;}" +
            "  .note{font-size:13px;color:#888;margin-top:6px;}" +
            "  .warn{background:#fff8e1;border-left:4px solid #ffc107;padding:15px 18px;border-radius:4px;margin:20px 0;font-size:14px;}" +
            "  .features{background:#f0fff4;border-left:4px solid #4caf50;padding:15px 18px;border-radius:4px;margin:20px 0;}" +
            "  .foot{background:#f9f9f9;text-align:center;padding:18px;font-size:12px;color:#aaa;}" +
            "</style></head><body>" +
            "<div class='wrap'>" +
            "  <div class='head'><h1>🎉 Welcome to Placify!</h1><p style='margin:8px 0 0;opacity:.9;'>Your placement journey starts here</p></div>" +
            "  <div class='body'>" +
            "    <h2 style='color:#667eea;margin-top:0;'>Hello, " + displayName + "! 👋</h2>" +
            "    <p>Thanks for signing up! Please verify your email address using the code below:</p>" +
            "    <div class='otp-box'>" +
            "      <p style='margin:0;font-size:14px;color:#666;font-weight:bold;'>YOUR VERIFICATION CODE</p>" +
            "      <div class='otp'>" + otp + "</div>" +
            "      <p class='note'>⏱️ Expires in 15 minutes &nbsp;|&nbsp; 🔢 3 attempts max</p>" +
            "    </div>" +
            "    <div class='warn'>⚠️ <strong>Do not share this code.</strong> Placify will never ask for your OTP.</div>" +
            "    <div class='features'>" +
            "      <strong>🚀 What you get with Placify:</strong>" +
            "      <ul style='margin:10px 0 0;padding-left:18px;'>" +
            "        <li>📄 AI Resume Optimizer &amp; ATS Score</li>" +
            "        <li>🏢 Company Insights &amp; Hiring Strategy</li>" +
            "        <li>💰 Salary Decoder (CTC to In-hand)</li>" +
            "        <li>🎓 Interview Prep Simulator</li>" +
            "        <li>💬 AI Career Chatbot</li>" +
            "      </ul>" +
            "    </div>" +
            "    <p style='margin-top:28px;'>Best regards,<br><strong>The Placify Team</strong></p>" +
            "  </div>" +
            "  <div class='foot'>© 2026 Placify · This is an automated email, please do not reply.</div>" +
            "</div>" +
            "</body></html>";
    }

    private String buildPasswordResetOtpHtml(String otp) {
        return "<!DOCTYPE html><html><head><meta charset='UTF-8'>" +
            "<style>" +
            "  body{font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;}" +
            "  .wrap{max-width:600px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);}" +
            "  .head{background:linear-gradient(135deg,#4caf50,#2e7d32);color:#fff;padding:40px 30px;text-align:center;}" +
            "  .head h1{margin:0;font-size:28px;}" +
            "  .body{padding:35px 30px;}" +
            "  .otp-box{background:#f1f8f1;border:3px dashed #4caf50;border-radius:12px;padding:25px;text-align:center;margin:30px 0;}" +
            "  .otp{font-size:42px;font-weight:bold;color:#4caf50;letter-spacing:10px;margin:8px 0;}" +
            "  .note{font-size:13px;color:#888;margin-top:6px;}" +
            "  .warn{background:#fff8e1;border-left:4px solid #ffc107;padding:15px 18px;border-radius:4px;margin:20px 0;font-size:14px;}" +
            "  .foot{background:#f9f9f9;text-align:center;padding:18px;font-size:12px;color:#aaa;}" +
            "</style></head><body>" +
            "<div class='wrap'>" +
            "  <div class='head'><h1>🔐 Password Reset</h1><p style='margin:8px 0 0;opacity:.9;'>Placify Security</p></div>" +
            "  <div class='body'>" +
            "    <h2 style='color:#4caf50;margin-top:0;'>Reset your password</h2>" +
            "    <p>We received a request to reset your Placify password. Use the OTP below to proceed:</p>" +
            "    <div class='otp-box'>" +
            "      <p style='margin:0;font-size:14px;color:#666;font-weight:bold;'>YOUR OTP CODE</p>" +
            "      <div class='otp'>" + otp + "</div>" +
            "      <p class='note'>⏱️ Expires in 10 minutes &nbsp;|&nbsp; 🔢 3 attempts max</p>" +
            "    </div>" +
            "    <div class='warn'>⚠️ If you did <strong>not</strong> request a password reset, ignore this email. Your account is safe.</div>" +
            "    <p>Best regards,<br><strong>The Placify Team</strong></p>" +
            "  </div>" +
            "  <div class='foot'>© 2026 Placify · This is an automated email, please do not reply.</div>" +
            "</div>" +
            "</body></html>";
    }

    // ─── Exception ───────────────────────────────────────────────────────────

    public static class EmailSendException extends RuntimeException {
        public EmailSendException(String message) { super(message); }
        public EmailSendException(String message, Throwable cause) { super(message, cause); }
    }
}
