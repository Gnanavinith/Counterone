function wrapLayout(title, bodyHtml) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F5F7FB;font-family:Inter,Arial,sans-serif;color:#4B5563;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#172554;padding:18px 24px;color:#FFFFFF;font-weight:700;font-size:16px;">
          GARMENT SUITE
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <h2 style="margin:0 0 12px;color:#111827;font-size:20px;">${title}</h2>
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#F5F7FB;color:#9CA3AF;font-size:12px;">
          Garment Suite Retail &amp; Billing Platform
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildWelcomeEmail({ name, businessName }) {
  return {
    subject: `Welcome to Garment Suite, ${name}!`,
    text: `Hi ${name}, your business "${businessName}" is now registered on Garment Suite.`,
    html: wrapLayout(
      `Welcome, ${name}!`,
      `<p>Your business <strong>${businessName}</strong> is ready on Garment Suite.</p>`
    ),
  };
}

export function buildPasswordResetEmail({ name, resetUrl }) {
  return {
    subject: 'Reset your Garment Suite password',
    text: `Hi ${name}, reset your password using this link: ${resetUrl}`,
    html: wrapLayout(
      'Reset your password',
      `<p>Hi ${name}, click below to reset your password:</p>
       <p><a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#2563EB;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a></p>`
    ),
  };
}

export function buildInvoiceEmail({ customerName, invoiceNumber, totalFormatted }) {
  return {
    subject: `Invoice ${invoiceNumber} from Garment Suite`,
    text: `Hi ${customerName}, thank you for your purchase. Invoice ${invoiceNumber} Total: ${totalFormatted}.`,
    html: wrapLayout(
      `Invoice ${invoiceNumber}`,
      `<p>Hi ${customerName}, thank you for shopping with us.</p>
       <p><strong>Total Paid:</strong> ${totalFormatted}</p>`
    ),
  };
}

export function buildLowStockEmail({ branchName, items }) {
  const listText = items.map((i) => `- ${i.name} (${i.sku}): ${i.qty} left`).join('\n');
  const listHtml = items
    .map((i) => `<li><strong>${i.name}</strong> (${i.sku}): ${i.qty} left</li>`)
    .join('');

  return {
    subject: `Low-Stock Alert (${branchName})`,
    text: `Low-stock items at ${branchName}:\n${listText}`,
    html: wrapLayout(
      `Low-Stock Alert · ${branchName}`,
      `<p>The following items are below reorder threshold:</p><ul>${listHtml}</ul>`
    ),
  };
}
