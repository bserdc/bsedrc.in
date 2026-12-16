import { copyFile } from 'node:fs/promises';

// GitHub Pages serves 404.html for unknown paths. Copying the SPA entrypoint
// there lets React Router restore direct links such as /student-registration.
await copyFile(new URL('../dist/index.html', import.meta.url), new URL('../dist/404.html', import.meta.url));
