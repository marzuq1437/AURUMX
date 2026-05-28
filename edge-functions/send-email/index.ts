// ============================================================
// AURUMX — Supabase Edge Function: send-email
// Deploy this in Supabase → Edge Functions → New Function
// Name it: send-email
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = "YOUR_RESEND_API_KEY"; // ← get free at resend.com
const FROM_EMAIL     = "AURUMX <noreply@aurumx.com>"; // ← your verified sender

serve(async (req) => {
  const { type, to, name, amount, method, reason } = await req.json();

  let subject = "";
  let html    = "";

  // ── BASE TEMPLATE ──
  const base = (content) => `
  <div style="font-family:'Segoe UI',sans-serif;background:#0A0A0A;padding:40px 0;min-height:100vh">
    <div style="max-width:560px;margin:0 auto;background:#181818;border:1px solid rgba(201,168,76,0.2);border-radius:14px;overflow:hidden">
      <!-- Header -->
      <div style="background:linear-gradient(135deg,#1a1500,#181818);padding:32px 36px 24px;border-bottom:1px solid rgba(201,168,76,0.15);text-align:center">
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;color:#C9A84C;letter-spacing:0.08em">AURUMX</div>
        <div style="font-size:11px;color:#888;letter-spacing:0.12em;margin-top:4px;text-transform:uppercase">Investment Platform</div>
      </div>
      <!-- Body -->
      <div style="padding:32px 36px">
        ${content}
      </div>
      <!-- Footer -->
      <div style="padding:20px 36px;border-top:1px solid rgba(255,255,255,0.06);text-align:center">
        <p style="font-size:12px;color:#555;margin:0">© 2026 AURUMX. All rights reserved.</p>
        <p style="font-size:11px;color:#444;margin:6px 0 0">This is an automated notification. Do not reply to this email.</p>
      </div>
    </div>
  </div>`;

  const btn = (text, color="#C9A84C") =>
    `<a href="https://aurumx.com/aurumx-dashboard.html" style="display:inline-block;background:${color};color:${color==='#C9A84C'?'#000':'#fff'};padding:12px 28px;border-radius:7px;font-weight:600;font-size:14px;text-decoration:none;margin-top:20px">${text}</a>`;

  const row = (label, val, color="#E8E8E0") =>
    `<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:14px">
      <span style="color:#888">${label}</span>
      <span style="color:${color};font-weight:600">${val}</span>
    </div>`;

  const fmt = (n) => "$" + parseFloat(n).toLocaleString("en-US",{minimumFractionDigits:2});

  // ── EMAIL TEMPLATES ──

  if (type === "deposit_approved") {
    subject = `✅ Deposit of ${fmt(amount)} Approved — AURUMX`;
    html = base(`
      <h2 style="color:#4ade80;font-size:22px;margin:0 0 6px">Deposit Approved! 🎉</h2>
      <p style="color:#888;font-size:14px;margin:0 0 24px">Hi ${name}, great news — your deposit has been verified and credited to your account.</p>
      <div style="background:#222;border-radius:10px;padding:16px 20px;margin-bottom:20px">
        ${row("Amount Deposited", fmt(amount), "#4ade80")}
        ${row("Payment Method", method)}
        ${row("Status", "✅ Approved", "#4ade80")}
      </div>
      <p style="color:#888;font-size:13px;line-height:1.7">Your balance has been updated. You can now activate an investment plan and start earning returns.</p>
      ${btn("View My Dashboard")}
    `);
  }

  else if (type === "deposit_rejected") {
    subject = `❌ Deposit of ${fmt(amount)} Could Not Be Verified — AURUMX`;
    html = base(`
      <h2 style="color:#f87171;font-size:22px;margin:0 0 6px">Deposit Not Verified</h2>
      <p style="color:#888;font-size:14px;margin:0 0 24px">Hi ${name}, unfortunately we were unable to verify your recent deposit.</p>
      <div style="background:#222;border-radius:10px;padding:16px 20px;margin-bottom:20px">
        ${row("Amount", fmt(amount))}
        ${row("Payment Method", method)}
        ${row("Status", "❌ Rejected", "#f87171")}
        ${reason ? row("Reason", reason, "#fbbf24") : ""}
      </div>
      <p style="color:#888;font-size:13px;line-height:1.7">If you believe this is a mistake, please contact our support team with your payment proof and transaction ID.</p>
      ${btn("Contact Support", "#C9A84C")}
    `);
  }

  else if (type === "withdrawal_approved") {
    subject = `✅ Withdrawal of ${fmt(amount)} Approved — AURUMX`;
    html = base(`
      <h2 style="color:#4ade80;font-size:22px;margin:0 0 6px">Withdrawal Approved! 💸</h2>
      <p style="color:#888;font-size:14px;margin:0 0 24px">Hi ${name}, your withdrawal request has been approved and is being processed.</p>
      <div style="background:#222;border-radius:10px;padding:16px 20px;margin-bottom:20px">
        ${row("Withdrawal Amount", fmt(amount), "#4ade80")}
        ${row("Method", method)}
        ${row("Processing Time", "1–3 Business Days")}
        ${row("Status", "✅ Approved", "#4ade80")}
      </div>
      <p style="color:#888;font-size:13px;line-height:1.7">Funds will be sent to your registered payment details. You will receive them within 1–3 business days depending on your chosen method.</p>
      ${btn("View My Dashboard")}
    `);
  }

  else if (type === "withdrawal_rejected") {
    subject = `❌ Withdrawal of ${fmt(amount)} Was Rejected — AURUMX`;
    html = base(`
      <h2 style="color:#f87171;font-size:22px;margin:0 0 6px">Withdrawal Rejected</h2>
      <p style="color:#888;font-size:14px;margin:0 0 24px">Hi ${name}, your withdrawal request could not be processed at this time.</p>
      <div style="background:#222;border-radius:10px;padding:16px 20px;margin-bottom:20px">
        ${row("Amount", fmt(amount))}
        ${row("Method", method)}
        ${row("Status", "❌ Rejected", "#f87171")}
        ${reason ? row("Reason", reason, "#fbbf24") : ""}
      </div>
      <p style="color:#888;font-size:13px;line-height:1.7">Please contact our support team if you need assistance or want to resubmit your withdrawal request.</p>
      ${btn("Contact Support", "#C9A84C")}
    `);
  }

  else if (type === "upgrade_required") {
    subject = `⚠️ Account Upgrade Required to Withdraw — AURUMX`;
    html = base(`
      <h2 style="color:#fbbf24;font-size:22px;margin:0 0 6px">Account Upgrade Required ⚠️</h2>
      <p style="color:#888;font-size:14px;margin:0 0 24px">Hi ${name}, you attempted to make your first withdrawal from your AURUMX account.</p>
      <div style="background:rgba(251,191,36,0.06);border:1px solid rgba(251,191,36,0.2);border-radius:10px;padding:20px;margin-bottom:20px">
        <p style="color:#fbbf24;font-size:14px;font-weight:600;margin:0 0 8px">🔒 Withdrawals are locked</p>
        <p style="color:#888;font-size:13px;line-height:1.7;margin:0">To protect your account and comply with our investment platform policies, withdrawals require an account tier upgrade before they can be processed.</p>
      </div>
      <p style="color:#E8E8E0;font-size:14px;font-weight:600;margin:0 0 10px">How to unlock withdrawals:</p>
      <ol style="color:#888;font-size:13px;line-height:2;padding-left:20px;margin:0 0 20px">
        <li>Contact our support team via Live Chat or Email</li>
        <li>Request an account tier upgrade</li>
        <li>Complete the upgrade process</li>
        <li>Withdrawals will be unlocked immediately</li>
      </ol>
      <div style="background:#222;border-radius:10px;padding:16px 20px;margin-bottom:20px">
        ${row("Withdrawal Attempted", fmt(amount))}
        ${row("Account Status", "Upgrade Required", "#fbbf24")}
      </div>
      <p style="color:#888;font-size:12px">Need help? Email us at <a href="mailto:support@aurumx.com" style="color:#C9A84C">support@aurumx.com</a> or use the live chat on our platform.</p>
      ${btn("Contact Support to Upgrade")}
    `);
  }

  // ── SEND VIA RESEND ──
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html })
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" }
  });
});
