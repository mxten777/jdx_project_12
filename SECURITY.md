# Security Notes

## Secrets
- Do not commit production credentials or Firebase keys to the repo.
- Use environment variables and CI/CD secret storage.

## Firebase Security Rules
- Ensure Firestore and Storage rules limit writes/reads to authorized users only.
- Example patterns:
  - Only group members can read/write items in a group.
  - Only message participants can read chat messages.

## Dependencies
- Keep dependencies up-to-date. Run `npm audit` and address vulnerabilities.

## Reporting
- For security issues, contact the maintainers privately (do not open a public issue with sensitive details).
