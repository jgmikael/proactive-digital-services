# Contributing

Use Node 24, install with npm ci and run the checks in the README. Keep synthetic fixtures, policy definitions and translations independent of presentation code. Add a denied case and a reassessment test for every new consequential transaction. Cite the source and licence of each external term. Regenerate examples after catalogue edits.

## Publishing

The active Pages source is the root of gh-pages. Push tested source to main, then run ./publish.sh from a clean checkout with repository write access and Chromium installed. The script runs verification, clones only the dedicated publication branch, copies the static build and examples, and pushes a normal commit. GitHub's built-in Pages workflow deploys this branch. Run the remote Playwright command in the README after deployment.

The repository workflow checks pull requests and main, and uploads a Pages artifact. For a future switch to direct Actions deployments, configure the Pages source as GitHub Actions, authorise main in the Pages environment and then set the PAGES_VIA_ACTIONS repository variable to true. Use one publication mode at a time.
