# John Paul Lacaron Portfolio

This is the editable, GitHub ready copy of JP's horizontal pixel office portfolio.

The experience begins with an interactive office loading scene that waits for the visitor to select Enter workspace, then opens into a welcome area with daylight controls, a curiosity shelf, JP's speech bubbles, desk notes, learning notes, and a contact invitation.

## Open it locally

Extract the ZIP first, then double click `index.html`. The portfolio works directly in a modern browser without installing Node.js.

If your browser restricts a feature when opening local files, you can also run:

```text
node server.cjs
```

Then open `http://localhost:4173`.

## Edit it

- `index.html` contains the page content and contact links.
- `office.css` controls the horizontal office layout.
- `loader.css` and `loader.js` control the opening office scene and real asset loading progress.
- `journey.js` controls the avatar animation.
- `assets` contains the pixel artwork and font.

Keep the folder structure intact so images, styles, and scripts continue to load.

## Publish with GitHub Pages

1. Create a new GitHub repository.
2. Upload everything inside this folder so `index.html` is at the repository root.
3. In the repository, open **Settings**, then **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select your main branch and the `/ (root)` folder, then save.

GitHub will display the public website address after deployment finishes.

## Deploy with Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, select **Add New**, then **Project**.
3. Import the GitHub repository.
4. Set **Framework Preset** to **Other**.
5. Leave the build command and output directory empty.
6. Select **Deploy**.

No environment variables or external services are required.

## Verification

The responsive loading scene, calculator, office sections, asset links, avatar phase logic, and direct local opening were checked before this package was created. The walking guide is limited to the Welcome to About transition.
