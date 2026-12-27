# The Yantra Project site

Astro static site for The Yantra Project.

```bash
npm install
npm run dev
```

Build and check the output:

```bash
npm run build && node --test tests/
```

Add a project: copy a file in `src/content/projects/`, change the front matter and body. Add `repo:` with the GitHub URL once the repository exists.

Regenerate the favicon, touch icon and social preview from the original logos:

```bash
uv run --with pillow python ../tools/favicons.py
```

Run it from the project root (the folder above `site/`).
