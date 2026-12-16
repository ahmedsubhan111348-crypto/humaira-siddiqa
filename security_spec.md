# Firestore Security Specification — Nation Group – Fast Target Co.

## 1. Data Invariants
1. **Default Deny**: Any collection not explicitly matched is denied for all reads and writes.
2. **Admin Identity**: Only verified Google users whose email matches the bootstrapped company email (`pinksaltfasttargetco@gmail.com`) or whose UID exists in `/admins/{uid}` (with `email_verified == true`) hold administrative privileges. Users cannot self-assign admin status or mutate `/admins`.
3. **PII Isolation**: Buyer PII (`businessEmail`, `whatsappNumber`, `fullName`, `companyName`) in `/inquiries`, `/appointments`, and `/users/{uid}/private/{docId}` is never readable by anonymous visitors or other users. Only `isAdmin()` or the owning authenticated user (`ownerUid == request.auth.uid`) may read their own record.
4. **Submission Integrity**: Public RFQ (`/inquiries`) and Appointment (`/appointments`) creations must pass strict schema validation (`keys().hasAll(...)`, `keys().hasOnly(...)`), enforce `status == 'pending'`, enforce `createdAt == request.time`, `updatedAt == request.time`, and reject shadow fields or oversized strings.
5. **Terminal & Controlled Status**: Non-admins can never update or delete `/inquiries`, `/appointments`, `/products`, `/categories`, `/certificates`, `/websiteSettings`, `/socialLinks`, or `/appointmentSlots`.
6. **Verified Certificates**: Public visitors can only view `/certificates` where `verified == true`. Unverified drafts are visible only to admins.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Inquiry**: `POST /inquiries/inq_1` with `{ ..., isAdmin: true, status: "pending" }` -> Denied by `keys().hasOnly(...)`.
2. **Status Bypass on Inquiry**: `POST /inquiries/inq_2` with `{ ..., status: "confirmed" }` -> Denied because `status` must be `"pending"` on creation.
3. **Timestamp Spoofing on Appointment**: `POST /appointments/apt_1` with `createdAt: "2020-01-01T00:00:00Z"` -> Denied because `createdAt == request.time` is enforced.
4. **PII Scraping List on Inquiries**: Anonymous or non-admin user calls `list /inquiries` -> Denied because `allow list` requires `isAdmin()` or `resource.data.ownerUid == request.auth.uid`.
5. **PII Scraping Get on Appointments**: Non-owner user calls `get /appointments/apt_1` -> Denied.
6. **Privilege Escalation on Users**: Authenticated user tries `create /admins/{uid}` -> Denied (`allow write: if false` for non-admin, or admin-only).
7. **ID Poisoning**: `POST /inquiries/invalid!id$with^junk` -> Denied by `isValidId()`.
8. **Resource Exhaustion (1MB String)**: `POST /inquiries/inq_3` with `customNotes` length `10000` -> Denied by `customNotes.size() <= 3000`.
9. **Unverified Email Admin Spoof**: Token with `email: 'pinksaltfasttargetco@gmail.com'` and `email_verified: false` -> Denied by `request.auth.token.email_verified == true`.
10. **Array Overflow on Product Grades**: Admin/attacker writes `grades` with 50 items -> Denied by `grades.size() <= 20`.
11. **Non-Admin Product Tampering**: Non-admin attempts `update /products/pink-salt-coarse` -> Denied by `isAdmin()`.
12. **Unverified Certificate Read**: Public visitor attempts `get /certificates/draft_cert` where `verified == false` -> Denied.
