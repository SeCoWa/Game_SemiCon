# GAMES

## TestGame on GitHub Pages

1. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
2. Merge the deployment workflow into `main`. Every push to `main` builds and deploys TestGame; the workflow can also be started manually from the Actions tab.
3. After the workflow succeeds, open <https://secowa.github.io/GAMES/projects/TestGame/>.

GitHub Pages deployments replace the entire site. To publish other games alongside TestGame in the future, add their build outputs to separate paths in the same Pages artifact before deploying; separate deployments would overwrite one another.