import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

interface ProjectConfig {
  id: string;
  repo: string;
  repoOwner?: string;
  branch: string;
  title: string;
  year: number;
  legacy: string;
  status: 'live' | 'upcoming';
  description: string;
  demoUrl: string;
  repoUrl: string;
  legacyUrl?: string;
  ecosystems: string[];
}

interface Manifest {
  registryBase: string;
  projects: ProjectConfig[];
}

const useRemote = process.argv.includes('--remote');
const manifest = (await Bun.file('projects.json').json()) as Manifest;

mkdirSync('r', { recursive: true });

const catalogItems: Array<{
  name: string;
  type: string;
  title: string;
  description: string;
  url: string;
}> = [];

for (const project of manifest.projects) {
  if (project.status !== 'live') continue;
  const owner = project.repoOwner ?? 'gokerDEV';

  for (const eco of project.ecosystems) {
    mkdirSync(`r/${eco}`, { recursive: true });
    const targetPath = `r/${eco}/${project.id}.json`;
    const localSource = resolve('..', project.repo, 'r', eco, `${project.id}.json`);
    const remoteUrl = `https://raw.githubusercontent.com/${owner}/${project.repo}/${project.branch}/r/${eco}/${project.id}.json`;

    let rawJson: string | null = null;

    if (!useRemote && existsSync(localSource)) {
      rawJson = await Bun.file(localSource).text();
      console.log(`  [local]  ${project.repo}/${eco}/${project.id}.json`);
    } else if (useRemote || !existsSync(targetPath)) {
      const res = await fetch(remoteUrl);
      if (res.ok) {
        rawJson = await res.text();
        console.log(`  [remote] ${remoteUrl}`);
      } else if (existsSync(targetPath)) {
        rawJson = await Bun.file(targetPath).text();
        console.warn(`  [cached] ${targetPath} (remote returned ${res.status})`);
      } else {
        console.warn(`  [skip]   ${remoteUrl} (${res.status})`);
      }
    } else {
      rawJson = await Bun.file(targetPath).text();
      console.log(`  [cached] ${targetPath}`);
    }

    if (!rawJson) continue;

    const parsed = JSON.parse(rawJson) as {
      type?: string;
      title?: string;
      description?: string;
    };
    const formatted = `${JSON.stringify(parsed, null, 2)}\n`;

    await Bun.write(targetPath, formatted);

    catalogItems.push({
      name: `${eco}/${project.id}`,
      type: parsed.type ?? 'registry:component',
      title: parsed.title ?? `${project.title} (${eco})`,
      description: parsed.description ?? project.description,
      url: `${manifest.registryBase}/r/${eco}/${project.id}.json`,
    });

    // Also emit flat root alias `r/{id}.json` from shadcn so `@goker/{id}` resolves cleanly
    if (eco === 'shadcn') {
      const flatPath = `r/${project.id}.json`;
      await Bun.write(flatPath, formatted);
      catalogItems.push({
        name: project.id,
        type: parsed.type ?? 'registry:component',
        title: parsed.title ?? project.title,
        description: parsed.description ?? project.description,
        url: `${manifest.registryBase}/r/${project.id}.json`,
      });
    }
  }
}

// Sync internal co-located packages (e.g. packages/re-form/r/{shadcn,coss}/*.json)
const internalPackagesDir = resolve('packages');
if (existsSync(internalPackagesDir)) {
  for (const pkgName of readdirSync(internalPackagesDir)) {
    const pkgRDir = resolve(internalPackagesDir, pkgName, 'r');
    if (!existsSync(pkgRDir)) continue;
    for (const eco of readdirSync(pkgRDir)) {
      const ecoDir = resolve(pkgRDir, eco);
      if (!existsSync(ecoDir)) continue;
      mkdirSync(`r/${eco}`, { recursive: true });
      for (const file of readdirSync(ecoDir)) {
        if (!file.endsWith('.json')) continue;
        const itemId = file.replace(/\.json$/, '');
        const rawJson = await Bun.file(resolve(ecoDir, file)).text();
        const parsed = JSON.parse(rawJson) as {
          type?: string;
          title?: string;
          description?: string;
        };
        const formatted = `${JSON.stringify(parsed, null, 2)}\n`;
        const targetPath = `r/${eco}/${file}`;
        await Bun.write(targetPath, formatted);
        console.log(`  [pkg]    packages/${pkgName}/r/${eco}/${file}`);

        catalogItems.push({
          name: `${eco}/${itemId}`,
          type: parsed.type ?? 'registry:component',
          title: parsed.title ?? `${itemId} (${eco})`,
          description: parsed.description ?? '',
          url: `${manifest.registryBase}/r/${eco}/${file}`,
        });

        if (eco === 'shadcn') {
          await Bun.write(`r/${file}`, formatted);
          catalogItems.push({
            name: itemId,
            type: parsed.type ?? 'registry:component',
            title: parsed.title ?? itemId,
            description: parsed.description ?? '',
            url: `${manifest.registryBase}/r/${file}`,
          });
        }
      }
    }
  }
}

const rootRegistry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'goker',
  homepage: manifest.registryBase,
  items: catalogItems,
};

await Bun.write('r/registry.json', `${JSON.stringify(rootRegistry, null, 2)}\n`);
console.log(`\nSynced ${catalogItems.length} registry items into r/registry.json.`);
