# Security Specification — Lexicon Arena Firestore Rules

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied for all reads and writes.
2. **Owner-Only PII & Personal Progress**: `users/{userId}`, `users/{userId}/wordProgress/{wordId}`, and `users/{userId}/sessions/{sessionId}` contain user-specific data (`email`, `wordProgress`, `sessions`). Non-admin users may only read and write documents inside their own `{userId}` namespace matching `request.auth.uid`, with `request.auth.token.email_verified == true`.
3. **Zero Privilege Escalation**: Standard users creating `/users/{userId}` MUST set `role == 'speller'` and `uid == request.auth.uid`. Users cannot elevate `role` to `'admin'` on update. Only verified Admins (`Parimandape@gmail.com` or `/admins/{uid}`) may hold or grant admin privileges.
4. **Master Gate on Subcollections**: Every single-document `get`, `create`, `update`, and `delete` on `/users/{userId}/wordProgress/{wordId}` and `/users/{userId}/sessions/{sessionId}` verifies that parent `/users/{userId}` exists.
5. **Strict Key & Size Enforcement**: Every `create` checks `keys().hasAll(...) && keys().hasOnly(...)` matching `firebase-blueprint.json`; every `update` checks `affectedKeys().hasOnly(...)`; every `string` checks `.size()` bounds; ID path variables match `^[a-zA-Z0-9_\-]+$`.
6. **Temporal & Ownership Immutability**: `createdAt == request.time` on creation and `incoming().createdAt == existing().createdAt` + `incoming().uid == existing().uid` on update; `updatedAt == request.time` on every write.
7. **Zero `get()`/`exists()` inside `allow list`**: Collection `list` rules evaluate `isOwner(userId)` or `isBootstrappedAdmin()` (token email check only, zero DB lookups).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/uid123`.
2. Unverified-email user attempting write to `/users/uid123`.
3. User A attempting to `get` or `list` User B's `/users/userB` document.
4. User A attempting to `create` `/users/userA` with `role: 'admin'` (self-assigned admin).
5. User A attempting to `update` `/users/userA` changing `role` from `'speller'` to `'admin'`.
6. User A attempting a Shadow Update adding an undocumented field `isVerified: true` to `/users/userA`.
7. User A attempting to spoof `uid: 'userB'` inside `/users/userA/wordProgress/sf-1`.
8. User A attempting to write an invalid path ID `../bad/id` or 200-char ID.
9. User A attempting to write client-forged `createdAt` or `updatedAt` != `request.time`.
10. User A attempting to write >120-char `spellerName` or >400-char `announcement`.
11. Non-admin attempting to write `/appConfig/global` or `/admins/userA`.
12. Spoofed admin email with `email_verified: false` attempting admin `list` on `/users`.
