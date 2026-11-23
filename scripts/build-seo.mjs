import { createJiti } from 'jiti';

// Render the same worked examples in built HTML and the interactive React page.
const jiti = createJiti(import.meta.url, { jsx: { runtime: 'automatic' } });
await jiti.import('./generate-seo.ts');
