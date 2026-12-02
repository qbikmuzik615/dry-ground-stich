# Dry Ground Recovery — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` contains resident email and signature details and may ONLY be read or written by the authenticated owner (`request.auth.uid == userId`) or a verified administrator.
2. **Resident Privacy Enforcement**: `/checkIns/{checkInId}` stores confidential evening journals and urge logs. Even house administrators are strictly blocked from reading another user's private check-ins.
3. **Zero Privilege Escalation**: No client write may inject `role` or `isAdmin` fields into `/users/{userId}` or write to `/admins/{adminId}`.
4. **Terminal State Locking**:
   - `/residentRequests/{requestId}` cannot be modified once `status == 'resolved'` (except by verified Admin).
   - `/curfewLogs/{logId}` cannot be modified once `status == 'verified_present'` (except by verified Admin).
   - `/uaScreens/{screenId}` cannot be modified once `result == 'cleared_negative'` or `result == 'lab_confirmed'` (except by verified Admin).
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`, and `createdAt` plus ownership fields (`userId`/`createdBy`) are immutable after creation.
6. **Zero-Cost List Security**: Every `allow list` rule enforces ownership directly via `resource.data` (or verified bootstrapped admin email claim) without `get()` or `exists()` lookups.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **Unauthenticated Read** on `/users/u1` (`auth: null`).
2. **Cross-User PII Snooping**: Authenticated user `u2` reading `/users/u1`.
3. **Private Journal Snooping**: Admin or user `u2` reading `/checkIns/chk1` belonging to `u1`.
4. **Ghost Field / Privilege Escalation**: `u1` creating `/users/u1` with `{ ..., isAdmin: true, role: "admin" }`.
5. **Email Spoofing**: Unverified token (`email_verified: false`, `email: "pj.ehsani@gmail.com"`) attempting admin read/write.
6. **Identity Spoofing on Create**: `u1` creating `/meetingAttendance/m1` with `{ userId: "u2", ... }`.
7. **ID Poisoning**: Creating `/checkIns/<1500-char-invalid-id>` or special characters `../evil`.
8. **Resource Poisoning / Denial of Wallet**: Creating `/checkIns/chk2` with a 10,000-character `journalText`.
9. **Client-Forged Timestamp**: Creating `/residentRequests/r1` with client timestamp instead of `request.time`.
10. **Terminal State Bypass**: Resident updating `/residentRequests/r1` after `status == 'resolved'`.
11. **Value Poisoning on Allowed Update Key**: Updating `/residentRequests/r1` `details` with a boolean `true` or 5000-char string.
12. **Immutable Ownership Tampering**: Updating `/curfewLogs/c1` to change `createdBy` or `createdAt`.
