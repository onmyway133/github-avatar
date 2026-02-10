## Show Avatars in GitHub

A Safari extension that adds the **author avatar** next to items in **Pull Requests** and **Issues** lists on GitHub Enterprise.

It tries to load the avatar from your GitHub Enterprise host first, and if that fails (for example for users like `dependabot`), it falls back to `github.com`.

## Features

- Works on PR and Issue list pages (`/pulls`, `/issues`)
- Shows a **round** avatar (configurable size)
- Uses **GHE as primary source**, with **github.com fallback**
- Re-applies automatically when GitHub updates the page (PJAX/Turbo)

## Install

1. Open Safari and go to **Safari > Settings > Extensions**

2. Click the **+** button to add a new extension, or drag and drop the extension file

3. Allow the extension to run on GitHub Enterprise domains when prompted

4. Open your PR or Issues list page, for example:
   - `https://<your-ghe-domain>/<org>/<repo>/pulls`

## Configuration

The extension supports GitHub Enterprise by default. To customize the base origin and other settings, edit the script:

### 1. Set your GitHub Enterprise domain (BASE_ORIGIN)

Open `github-avatar.user.js` and update this line:

```js
const BASE_ORIGIN = window.location.origin;
```

If you want to force a specific host (recommended if you use multiple environments), set it explicitly, e.g.:

```js
const BASE_ORIGIN = 'https://mycompany.ghe.com';
```

### 2. Fallback domain (optional)

By default, the script falls back to GitHub.com:

```js
const FALLBACK_ORIGIN = 'https://github.com';
```

You can change or remove that if your organization policy requires it.

### 3. Avatar size

Change:

```js
const SIZE = 36;
```

## Notes / Troubleshooting

- The extension only runs on domains you allow in Safari settings.
  If your GitHub Enterprise domain is not working, check **Safari > Settings > Extensions > GitHub Avatar** and ensure the domain has permission.

- If avatars don't show on a specific list view, GitHub might be using a different DOM layout on that page.
  Open an issue and include the page URL and a screenshot.

- To update the extension code, open Safari > Settings > Extensions, then update the extension file.

## License

MIT

## Author

Khoa Pham (onmyway133@gmail.com)
