# Spec: Authentication & Account Management

## Providers

### Gmail (OAuth2)
- Scopes: `gmail.readonly`, `gmail.send`, `gmail.modify`
- Flow: NextAuth GoogleProvider → access_token + refresh_token stored encrypted in KV
- Token refresh: NextAuth handles automatically on 401

### Office 365 (OAuth2)
- Scopes: `mail.read`, `mail.send`, `mail.readwrite`, `offline_access`
- Flow: NextAuth AzureADProvider → MSAL token stored encrypted in KV
- Tenant: common (multi-tenant)

### IMAP (Yahoo, AOL, custom)
- UI: Modal form → host, port, email, password (app password for Yahoo/AOL)
- Storage: AES-256 encrypted in KV under key `imap:{userId}:{accountId}`
- Validation: Test connection on save (IMAP AUTHENTICATE)
- SMTP: same credentials, outbound port 587 STARTTLS

## Account Management UI
- Settings → Accounts → list of connected accounts with color dots
- "Add Account" → picker: Gmail | Office 365 | Other (IMAP)
- Max 5 accounts per user
- Remove account → revoke tokens + delete cached emails

## Session
- NextAuth JWT strategy
- 30-day session, refresh on activity
- Account switcher in top bar (avatar dropdown)
