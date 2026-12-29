# Alexander the Great

Scroll-driven static site. No build step, no dependencies to install.

## Run locally
    python3 -m http.server 8000 -d public
Open http://localhost:8000 (opening index.html directly from disk will not load the images).

## Deploy on Render
1. Push the contents of this folder to a GitHub repo, with `render.yaml` at the repo root.
2. In the Render dashboard: New > Blueprint, pick the repo, and apply.
