import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { templateCatalog, instantiateTemplate } = await server.ssrLoadModule(
    '/src/features/templates/templateCatalog.ts',
  );
  const { templateDigest } = await server.ssrLoadModule(
    '/src/features/templates/templateFingerprint.ts',
  );
  const manifest = Object.fromEntries(
    await Promise.all(
      templateCatalog.map(async (t) => [
        t.id,
        {
          version: t.version,
          schemaVersion: 1,
          seedDigest: await templateDigest(instantiateTemplate(t.id)),
        },
      ]),
    ),
  );
  await writeFile(
    'src/features/templates/templateManifest.ts',
    'export const templateManifest = ' + JSON.stringify(manifest, null, 2) + ' as const;\n',
  );
} finally {
  await server.close();
}
