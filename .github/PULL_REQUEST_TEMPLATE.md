## What changed

<!-- One or two sentences. Link the plan.md checkbox or issue this closes. -->

## Why

<!-- The symptom or reason. What breaks / is missing without this? -->

## Scope

- [ ] New endpoint(s) — added to `docs/ARCHITECTURE.md` endpoint map
- [ ] New env var — added to `src/lib/env.js` **and** `.env.example` **and** `docs/SETUP.md`
- [ ] Schema change — migration/back-fill note below
- [ ] UI only

## Verification

<!-- Commands you actually ran, and what you saw. -->

```
npm run build   →
GET /api/…      →
```

- [ ] Build passes with no new warnings
- [ ] Page/endpoint exercised manually
- [ ] Tenant isolation checked with a second user (if business data is touched)
- [ ] `plan.md` updated

## Risk

<!-- Anything a reviewer should be suspicious of: slug history, QR resolution,
     uploads on disk, bridge imports, breaking response shape. "None" is a valid answer. -->
