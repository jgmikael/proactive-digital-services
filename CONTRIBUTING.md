# Contributing

Use Node 24, install with npm ci and run the checks in the README. Keep synthetic fixtures, policy definitions and translations independent of presentation code. Add a denied case and a reassessment test for every new consequential transaction. Cite the source and licence of each external term. Regenerate examples after catalogue edits.

## Publishing

GitHub Pages uses GitHub Actions. A push to main runs verification, builds the demo and packages the semantic downloads and offline ZIP. The deploy job publishes the verified artifact through the github-pages environment. Pull requests run verification only. To redeploy main, select Verify and publish under Actions and choose Run workflow.

For local packaging, run bash publish.sh after npm run build and npm run e2e. The script requires zip and unzip. After deployment, compare revision.txt at the site root with the main commit SHA and run the remote Playwright command in the README.
