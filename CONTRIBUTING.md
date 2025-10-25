# Contributing to 우리끼리 당근 (동호당)

Thanks for your interest in contributing! This project follows a contributor-friendly workflow.

## How to contribute

1. Fork the repository and create a branch for your feature/fix:

```powershell
# Windows (PowerShell)
git clone <your-fork-url>
cd jdx_project_12
git checkout -b feature/your-feature-name
```

2. Follow code style and TypeScript conventions. Keep changes small and focused.

3. Run tests and linters (if configured) and ensure TypeScript compiles.

4. Open a pull request against `main` with a clear title and description. Link related issues.

## Branching and PR rules

- Main branch: `main` (production-ready)
- Development branch: use feature branches `feature/*`, `fix/*`, `chore/*`.
- Include a short description, testing steps, and screenshots (if UI changes) in PR.

## Code style

- TypeScript for all new code
- Keep functions small and well-typed
- Use existing utilities where appropriate

## Local development

1. Install dependencies:

```powershell
npm install
```

2. Start dev server:

```powershell
npm run dev
```

3. If you need Firebase emulators, start them separately (if configured):

```powershell
npx firebase emulators:start
```

## Reporting bugs

Open an issue describing the problem, environment, and steps to reproduce. Provide logs and screenshots where helpful.

## Security

If you discover a security vulnerability, please contact the maintainers privately instead of opening a public issue.
