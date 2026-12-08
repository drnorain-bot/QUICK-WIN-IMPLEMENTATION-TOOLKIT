# Repository working instructions

- The project owner works alone and prefers a simple workflow: work directly on `main` and commit changes to `main`. Do not create feature branches or pull requests unless the owner explicitly asks for them.
- Before making changes, update the local checkout from `origin/main` and check for existing work. Do not overwrite other changes.
- Run checks appropriate to the changes before committing. Preserve the owner's existing work and data.
- Push changes to GitHub independently of Vercel deployment. Automatic Git deployments are disabled; deploy a specific tested commit only when the owner requests a preview or release. Confirm the target and report the deployment status and commit.
