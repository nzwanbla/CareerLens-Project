const fs = require('fs');
const axios = require('axios');
const nodemailer = require('nodemailer');

class EmailService {
  getConfig() {
    const brevoApiKey = process.env.BREVO_API_KEY || '';
    const smtpHost = process.env.SMTP_HOST || 'smtp-relay.brevo.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpSecure = process.env.SMTP_SECURE === 'true';
    const smtpUser = process.env.SMTP_USER || '';
    const smtpPass = process.env.SMTP_PASSWORD || '';
    const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_FROM || 'no-reply@careerlens.app';
    const senderName = process.env.BREVO_SENDER_NAME || 'CareerLens';
    const replyTo = process.env.EMAIL_REPLY_TO || '';

    return {
      brevoApiKey,
      smtpHost,
      smtpPort,
      smtpSecure,
      smtpUser,
      smtpPass,
      senderEmail,
      senderName,
      replyTo
    };
  }

  isConfigured() {
    const cfg = this.getConfig();
    return Boolean(cfg.brevoApiKey || (cfg.smtpUser && cfg.smtpPass));
  }

  async sendTransactionalEmail({ to, subject, html, attachments = [] }) {
    const cfg = this.getConfig();

    try {
      // 1. Prioritas: Brevo Transactional Email API (HTTP Port 443)
      if (cfg.brevoApiKey) {
        const brevoAttachments = await Promise.all(
          attachments.map(async (att) => {
            if (att.contentBase64) {
              return { name: att.filename, content: att.contentBase64 };
            }
            if (att.buffer) {
              return { name: att.filename, content: att.buffer.toString('base64') };
            }
            if (att.path) {
              const fileBuffer = await fs.promises.readFile(att.path);
              return { name: att.filename, content: fileBuffer.toString('base64') };
            }
            return null;
          })
        );

        const payload = {
          sender: { name: cfg.senderName, email: cfg.senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html
        };

        const validAttachments = brevoAttachments.filter(Boolean);
        if (validAttachments.length > 0) {
          payload.attachment = validAttachments;
        }
        if (cfg.replyTo) {
          payload.replyTo = { email: cfg.replyTo };
        }

        await axios.post('https://api.brevo.com/v3/smtp/email', payload, {
          timeout: 15000,
          headers: {
            'api-key': cfg.brevoApiKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        return;
      }

      // 2. Fallback: Brevo SMTP / Nodemailer SMTP
      if (cfg.smtpUser && cfg.smtpPass) {
        const transporter = nodemailer.createTransport({
          host: cfg.smtpHost,
          port: cfg.smtpPort,
          secure: cfg.smtpSecure,
          auth: {
            user: cfg.smtpUser,
            pass: cfg.smtpPass
          }
        });

        await transporter.sendMail({
          from: `"${cfg.senderName}" <${cfg.senderEmail}>`,
          to,
          replyTo: cfg.replyTo || undefined,
          subject,
          html,
          attachments: attachments.map((att) => ({
            filename: att.filename,
            path: att.path,
            content: att.buffer,
            contentType: att.contentType || 'application/octet-stream'
          }))
        });
        return;
      }

      const configErr = new Error('Layanan pengiriman email belum dikonfigurasi pada server.');
      configErr.status = 503;
      configErr.expose = true;
      throw configErr;
    } catch (error) {
      if (error.expose) {
        throw error;
      }
      const status = error.response?.status;
      console.error('[Email Delivery Error]', status ? `Provider HTTP ${status}` : error.message);
      const deliveryErr = new Error('Gagal mengirim email melalui layanan pengiriman. Pastikan konfigurasi Brevo valid.');
      deliveryErr.status = 502;
      deliveryErr.expose = true;
      throw deliveryErr;
    }
  }
}

module.exports = new EmailService();
