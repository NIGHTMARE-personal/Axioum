# Axiom Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation**: Every user profile (`/users/{userId}`) and subcollection document (`/users/{userId}/lessonProgress/{lessonId}`, `/users/{userId}/dailyCompletions/{challengeId}`, `/users/{userId}/activityLog/{entryId}`) is readable and writable exclusively by the authenticated owner (`request.auth.uid == userId`).
2. **Verified Identity for Writes**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Master Gate Parent Existence**: Subcollection records (`lessonProgress`, `dailyCompletions`, `activityLog`) cannot be created or updated unless the parent `/users/{userId}` document exists.
4. **Schema & Boundary Integrity**: Every field conforms verbatim to `firebase-blueprint.json` types, enum allowlists, regexes (`^[a-zA-Z0-9_\\-]+$`, `^\\d{4}-\\d{2}-\\d{2}$`), and string length limits (`<= 80`, `<= 120`, `<= 64`, `<= 128`), with zero undeclared shadow fields.
5. **Temporal Integrity & Immutability**: `createdAt`, `updatedAt`, and `completedAt` must strictly equal `request.time` on creation/update; `uid`, `userId`, `courseId`, `lessonId`, `challengeId`, and `createdAt` are immutable after creation.
6. **Terminal State Locking**: Once a `dailyCompletions` document is created (`solved == true`) or an `activityLog` entry is appended, it cannot be modified or tampered with.

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-Tenant Profile Read**: User B attempts `get /users/userA`. Must be `PERMISSION_DENIED`.
2. **Identity Spoofing on Create**: User A attempts `create /users/userA` with `{ uid: "userB", ... }`. Must be `PERMISSION_DENIED`.
3. **Shadow Field Injection (Ghost Field)**: User A attempts `create /users/userA` including `isAdmin: true`. Must be `PERMISSION_DENIED`.
4. **Unverified Email Spoof**: User A with `email_verified: false` attempts `update /users/userA`. Must be `PERMISSION_DENIED`.
5. **Resource Poisoning via Oversized ID**: User A attempts `create /users/userA/lessonProgress/${'a'.repeat(300)}`. Must be `PERMISSION_DENIED`.
6. **Resource Poisoning via Oversized String**: User A attempts `update /users/userA` with `displayName: 'x'.repeat(200)`. Must be `PERMISSION_DENIED`.
7. **Client Timestamp Forgery**: User A attempts `create /users/userA/activityLog/act_1` with backdated `createdAt`. Must be `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: User A attempts `update /users/userA` modifying `uid` or `createdAt`. Must be `PERMISSION_DENIED`.
9. **Value Poisoning on Allowed Update Key**: User A attempts `update /users/userA` with `dailyGoalXp: 999999` (outside `[50, 100, 150, 200]`). Must be `PERMISSION_DENIED`.
10. **Terminal State Mutation (Daily Challenge)**: User A attempts `update /users/userA/dailyCompletions/daily-today` to inflate `xpEarned`. Must be `PERMISSION_DENIED`.
11. **Append-Only Log Tampering**: User A attempts `update` or `delete` on `/users/userA/activityLog/act_1`. Must be `PERMISSION_DENIED`.
12. **Orphaned Subcollection Record**: User A attempts `create /users/userA/lessonProgress/logic-1-gates` when `/users/userA` does not exist. Must be `PERMISSION_DENIED`.
