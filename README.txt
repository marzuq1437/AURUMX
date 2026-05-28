╔══════════════════════════════════════════════╗
║     AURUMX — FULLY CONNECTED VERSION         ║
╚══════════════════════════════════════════════╝

SETUP:
  1. Supabase SQL Editor → run supabase_schema.sql
  2. Enable Email auth in Supabase → Authentication → Providers
  3. Deploy folder to Netlify (drag & drop)

WHAT IS FULLY CONNECTED:
  ✅ Homepage → all buttons link correctly
  ✅ Login / Signup → real Supabase auth
  ✅ Google Sign In → real OAuth
  ✅ Dashboard → real balance, transactions, investments, referral
  ✅ Deposit → saves to Supabase database
  ✅ Withdrawal → saves to Supabase, blocked if first-time (upgrade required)
  ✅ Plans page → orders save to investments table
  ✅ Contact form → saves to contact_messages table
  ✅ Admin deposits → approve/reject updates database
  ✅ Admin withdrawals → approve/reject updates database
  ✅ Admin credit profit → updates investor balance
  ✅ Admin unlock withdrawal → updates profile
  ✅ Admin Send Mail → compose & broadcast to all investors
  ✅ Admin Messages → view all contact form submissions
  ✅ Admin login gate → Email + Password + 6-digit PIN + lockout

YOUR WALLETS (set in dashboard):
  BTC       bc1qchx35zkpf6kagnnh3a9k0wfhs32kfj9twt7k2c
  ETH       0x021FEadDb74F0Bf4f45fDf5B46705211c207d9d7
  USDC      0x021FEadDb74F0Bf4f45fDf5B46705211c207d9d7
  BNB BEP20 0x021FEadDb74F0Bf4f45fDf5B46705211c207d9d7
  USDT ERC20 0x021FEadDb74F0Bf4f45fDf5B46705211c207d9d7
  USDT TRC20 TTazx5zJtkYbvB8vQy66MkLpotJKwsWpbA

ADMIN LOGIN (change before going live):
  Email:    admin@aurumx.com
  Password: AurumX@2026!
  PIN:      246810

DEPLOY: netlify.com → Add site → Deploy manually → drag folder
