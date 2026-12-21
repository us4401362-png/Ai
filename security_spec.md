# Security Specification — Background Remover Pro (Firestore)

## Data Invariants
1. A user can only read, create, update, or delete their own profile (`/users/{userId}`) and subcollections (`usage`, `presets`, `history`).
2. PII (`email`) in `/users/{userId}` is strictly isolated to the owning verified user (`request.auth.uid == userId`). No blanket `isSignedIn()` reads or public listing exist anywhere.
3. All subcollection documents require an existing parent `/users/{userId}` document (Master Gate) and enforce `ownerId == request.auth.uid`.
4. Clients cannot self-assign `plan: "pro"` on creation or mutate `plan` during updates.
5. Immutable fields (`uid`, `ownerId`, `date`, `createdAt`) cannot be altered after creation.
6. Every timestamp (`createdAt` on create, `updatedAt` on create/update) must equal `request.time`.
7. Document IDs are validated with `isValidId()` (`^[a-zA-Z0-9_-]+$`, max length 128); `dateKey` must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`.
8. No raw images, base64 payloads, or shadow/extra fields are allowed (`keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update).

## The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated read**: `GET /users/alice` with `auth = null`.
2. **Cross-user PII leak**: `GET /users/alice` with `auth.uid = "bob"`.
3. **Unverified email write**: `CREATE /users/alice` with `email_verified = false`.
4. **Self-assigned Pro escalation**: `CREATE /users/alice` with `{ ..., plan: "pro" }`.
5. **Plan tamper on update**: `UPDATE /users/alice` with `{ plan: "pro", updatedAt: request.time }`.
6. **Shadow/ghost field injection**: `CREATE /users/alice` with extra field `isAdmin: true`.
7. **Spoofed timestamp**: `CREATE /users/alice/history/h1` with `createdAt: "2020-01-01T00:00:00Z"`.
8. **Cross-user preset creation**: `CREATE /users/alice/presets/p1` with `auth.uid = "bob"`.
9. **Owner ID spoofing**: `CREATE /users/bob/presets/p1` with `ownerId: "alice"`.
10. **ID poisoning**: `CREATE /users/alice/presets/<1500-char-invalid-id>` with special characters.
11. **Oversized file metadata**: `CREATE /users/alice/history/h1` with `sizeBytes: 999999999`.
12. **Blanket collection listing**: `LIST /users` by any authenticated user.
