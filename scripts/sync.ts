import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

interface ProjectConfig {
  id: string;
  repo: string;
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

  for (const eco of project.ecosystems) {
    mkdirSync(`r/${eco}`, { recursive: true });
    const targetPath = `r/${eco}/${project.id}.json`;
    const localSource = resolve('..', project.repo, 'r', eco, `${project.id}.json`);
    const remoteUrl = `https://raw.githubusercontent.com/gokerDEV/${project.repo}/${project.branch}/r/${eco}/${project.id}.json`;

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

    await Bun.write(targetPath, JSON.stringify(parsed, null, 2) + '\n');

    catalogItems.push({
      name: `${eco}/${project.id}`,
      type: parsed.type ?? 'registry:component',
      title: parsed.title ?? `${project.title} (${eco})`,
      description: parsed.description ?? project.description,
      url: `${manifest.registryBase}/r/${eco}/${project.id}.json`,
    });
  }
}

const rootRegistry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'goker-ui',
  homepage: manifest.registryBase,
  items: catalogItems,
};

await Bun.write('r/registry.json', JSON.stringify(rootRegistry, null, 2) + '\n');
console.log(`\nSynced ${catalogItems.length} registry items into r/registry.json.`);
