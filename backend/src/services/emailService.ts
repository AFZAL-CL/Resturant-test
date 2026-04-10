import nodemailer from 'nodemailer';
import config from '../config';
import logger from '../utils/logger';

// ============================================================
// Email Service — SMTP email sending
// ============================================================

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
    if (!transporter && config.smtpHost && config.smtpUser) {
        transporter = nodemailer.createTransport({
            host: config.smtpHost,
            port: config.smtpPort,
            secure: config.smtpPort === 465,
            auth: {
                user: config.smtpUser,
                pass: config.smtpPass,
            },
        });
    }
    return transporter;
}

export class EmailService {

    static async send(to: string, subject: string, html: string): Promise<boolean> {
        const smtp = getTransporter();
        if (!smtp) {
            logger.warn('SMTP not configured, skipping email', { to, subject });
            return false;
        }

        try {
            await smtp.sendMail({
                from: config.smtpFrom,
                to,
                subject,
                html,
            });
            logger.info('Email sent', { to, subject });
            return true;
        } catch (err) {
            logger.error('Email send failed', {
                to,
                subject,
                error: (err as Error).message,
            });
            return false;
        }
    }

    static async sendOrderConfirmation(to: string, orderDetails: {
        orderId: string;
        items: { name: string; quantity: number; totalPrice: number }[];
        total: number;
        type: string;
    }): Promise<boolean> {
        const itemsHtml = orderDetails.items
            .map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>₹${i.totalPrice.toFixed(2)}</td></tr>`)
            .join('');

        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Order Confirmed! 🎉</h2>
        <p>Your ${orderDetails.type} order <strong>#${orderDetails.orderId.slice(-8)}</strong> has been placed.</p>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #f3f4f6;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px;">Qty</th>
              <th style="padding: 8px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr style="border-top: 2px solid #333; font-weight: bold;">
              <td colspan="2" style="padding: 8px;">Total</td>
              <td style="padding: 8px; text-align: right;">₹${orderDetails.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">Thank you for choosing us!</p>
      </div>
    `;

        return EmailService.send(to, `Order Confirmed — #${orderDetails.orderId.slice(-8)}`, html);
    }

    static async sendPasswordReset(to: string, resetUrl: string): Promise<boolean> {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reset Password</a>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">If you didn't request this, please ignore this email.</p>
      </div>
    `;
        return EmailService.send(to, 'Password Reset Request', html);
    }

    static async sendReservationConfirmation(to: string, details: {
        date: string;
        time: string;
        partySize: number;
        branchName: string;
    }): Promise<boolean> {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Reservation Confirmed! 🍽️</h2>
        <p><strong>Date:</strong> ${details.date}</p>
        <p><strong>Time:</strong> ${details.time}</p>
        <p><strong>Party Size:</strong> ${details.partySize} guests</p>
        <p><strong>Location:</strong> ${details.branchName}</p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">We look forward to seeing you!</p>
      </div>
    `;
        return EmailService.send(to, `Reservation Confirmed — ${details.date}`, html);
    }
}

export default EmailService;
