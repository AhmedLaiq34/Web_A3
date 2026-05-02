import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendNewLeadEmail(to: string, leadName: string, leadEmail: string, leadPhone: string, propertyInterest: string, budget: number) {
  const from = `"${process.env.FROM_NAME || 'Property CRM'}" <${process.env.FROM_EMAIL || 'noreply@propertycrm.com'}>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">New Lead Alert</h2>
      <p>A new lead has been created in the system. Here are the details:</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Name</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadName}</td>
        </tr>
        <tr>
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Email</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadEmail}</td>
        </tr>
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Phone</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadPhone}</td>
        </tr>
        <tr>
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Property Interest</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${propertyInterest}</td>
        </tr>
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Budget</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">PKR ${budget.toLocaleString()}</td>
        </tr>
      </table>
      <p style="margin-top: 24px; color: #6b7280; font-size: 14px;">Please log in to the CRM to take action on this lead.</p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    subject: 'New Lead Alert - Property CRM',
    html,
  });
}

export async function sendAssignmentEmail(to: string, agentName: string, leadName: string, leadEmail: string, leadPhone: string, propertyInterest: string, notes?: string) {
  const from = `"${process.env.FROM_NAME || 'Property CRM'}" <${process.env.FROM_EMAIL || 'noreply@propertycrm.com'}>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #059669;">Lead Assignment Notification</h2>
      <p>Hi ${agentName},</p>
      <p>A new lead has been assigned to you. Here are the details:</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Lead Name</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadName}</td>
        </tr>
        <tr>
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Email</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadEmail}</td>
        </tr>
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Phone</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${leadPhone}</td>
        </tr>
        <tr>
          <td style="padding: 12px; border: 1px solid #e5e7eb; font-weight: bold;">Property Interest</td>
          <td style="padding: 12px; border: 1px solid #e5e7eb;">${propertyInterest}</td>
        </tr>
      </table>
      ${notes ? `<div style="margin-top: 24px; padding: 12px; background-color: #fef3c7; border-left: 4px solid #f59e0b; color: #92400e;"><p style="margin: 0; font-weight: bold;">Notes:</p><p style="margin: 8px 0 0 0;">${notes}</p></div>` : ''}
      <p style="margin-top: 16px; color: #6b7280; font-size: 14px;">You can view and manage this lead in your CRM dashboard.</p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    subject: 'New Lead Assigned - Property CRM',
    html,
  });
}
