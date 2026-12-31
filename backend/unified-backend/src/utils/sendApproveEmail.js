// utils/sendApproveEmail.js
const nodemailer = require('nodemailer');
require('dotenv').config();

// Serialize locally only, never deliver email.
const transporter = nodemailer.createTransport({ jsonTransport: true });

async function sendApprovalEmail(adminEmail, organizer, approvalLink) {
    const mailOptions = {
        from: 'demo@example.invalid',
        to: adminEmail,
        subject: 'Organizer Approval Request',
        html: `<p>New organizer registration request:</p>
               <ul>
                 <li>Name: ${organizer.organizer_name}</li>
                 <li>Email: ${organizer.email}</li>
               </ul>
               <p><a href="${approvalLink}">Approve this organizer</a></p>`
    };
    await transporter.sendMail(mailOptions);
}

module.exports = { sendApprovalEmail };