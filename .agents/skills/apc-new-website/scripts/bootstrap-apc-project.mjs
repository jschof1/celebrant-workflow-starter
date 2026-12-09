#!/usr/bin/env node

import { cp, copyFile, lstat, mkdir, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const DEFAULT_DESTINATION = join(homedir(), 'Documents', 'GitHub');
const STARTER = join(DEFAULT_DESTINATION, 'celebrant-workflow-starter');
const CANONICAL_DOCS = [
  ['client-brief.template.md', 'client-brief.md'],
  ['reference-analysis.template.md', 'reference-analysis.md'],
  ['design-system.template.md', 'design-system.md'],
  ['master-prompt.template.md', 'master-prompt.md'],
  ['build-prompt.template.md', 'build-prompt.md'],
  ['brochure-plan.template.md', 'brochure-plan.md'],
  ['asset-manifest.template.md', 'assets/asset-manifest.md'],
];
const EXCLUDED_NAMES = new Set(['.git', '.DS_Store', 'node_modules', 'dist']);

function usage(message) {
  if (message) console.error(`Error: ${message}\n`);
  console.error(`Usage:\n  node ${basename(fileURLToPath(import.meta.url))} --name <client name> --intake <path> [--destination <folder>] [--slug <slug>] [--no-git] [--dry-run]`);
  process.exit(message ? 1 : 0);
}

function readArgs(argv) {
  const args = { destination: DEFAULT_DESTINATION, git: true, dryRun: false };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === '--help' || value === '-h') usage();
    if (value === '--no-git') {
      args.git = false;
      continue;
    }
    if (value === '--dry-run') {
      args.dryRun = true;
      continue;
    }
    if (!['--name', '--intake', '--destination', '--slug'].includes(value)) usage(`Unknown option: ${value}`);
    const optionValue = argv[index + 1];
    if (!optionValue || optionValue.startsWith('--')) usage(`Missing value for ${value}`);
    args[value.slice(2)] = optionValue;
    index += 1;
  }
  if (!args.name) usage('Provide --name.');
  if (!args.intake) usage('Provide --intake.');
  return args;
}

function slugify(value) {
  const normalized = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!normalized) usage('The client name cannot be converted to a safe folder name.');
  return normalized.startsWith('celebrant-') ? normalized : `celebrant-${normalized}`;
}

function inside(parent, candidate) {
  const pathFromParent = relative(parent, candidate);
  return pathFromParent && !pathFromParent.startsWith('..') && !pathFromParent.includes(`${join('..', '')}`) && !pathFromParent.startsWith('/') && !pathFromParent.startsWith('\\');
}

function shouldCopy(source) {
  const name = basename(source);
  return !EXCLUDED_NAMES.has(name) && !name.startsWith('.env');
}

async function pathKind(path) {
  try {
    return await lstat(path);
  } catch {
    return null;
  }
}

async function copyDirectoryContents(source, target) {
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (!shouldCopy(entry.name)) continue;
    await cp(join(source, entry.name), join(target, entry.name), {
      recursive: true,
      errorOnExist: true,
      force: false,
      filter: shouldCopy,
    });
  }
}

function qualityLoop(name) {
  return `# Website Quality Loop\n\n## Objective\n\nCreate a local review candidate for ${name} that accurately represents the locked brief, feels visually distinctive rather than merely clean, and reaches the deliberate, clear, polished reference bar while remaining distinct to this client.\n\n## Metrics\n\n- Canonical docs and asset manifest reconcile the intake and list unresolved facts.\n- All intended routes, navigation, contact paths, and forms work locally.\n- Desktop and mobile screenshots show no overflow, broken images, placeholder copy, incoherent composition, poor logo legibility, or unreadable text over backgrounds.\n- APC, British English, logo, background, video, accessibility, SEO, and performance checks pass.\n- Every non-client asset has a traceable asset-manifest entry; video has a tested poster and reduced-motion fallback.\n- Each visual round names the strongest signature moment, the largest generic or flat gap, and the evidence that one high-leverage remedy made the experience more deliberate.\n- A fresh visual critic identifies the largest remaining gap by inspecting real screenshots against the brief and approved references.\n\n## Boundaries\n\n- Local edits, renders, and tests only.\n- Do not invent client facts, prices, testimonials, third-party imagery rights, contact details, domain state, or approvals.\n- Treat imagery deliberately supplied in the named client website intake as usable for that website unless a specific restriction, source conflict, or privacy concern is evident; a missing separate rights statement is not a blocker.\n- Do not deploy, change DNS/email, upload, publish, send messages, spend money, or use external provider credentials.\n- Default maximum: three improvement rounds unless Jack changes the budget.\n- Stop and escalate when a required client decision is missing, the same blocker repeats, or evidence no longer shows a meaningful gain.\n\n## Visual Escalation\n\nA clean page is not automatically a visual pass. Inspect real desktop and mobile renders, retain the strongest client-appropriate signature moment, and make one coherent improvement to composition, hierarchy, typography, art direction, background, imagery, motion, or detail. Do not add decorative noise or damage readability, accessibility, conversion, or the locked brief.\n\n## Round 0 — Bootstrap\n\n- Status: project created from the generic APC starter.\n- Next: complete the core docs, asset manifest, and brief gate before implementation.\n`;
}

async function main() {
  const args = readArgs(process.argv.slice(2));
  const destination = resolve(args.destination);
  const slug = args.slug ? slugify(args.slug) : slugify(args.name);
  const target = resolve(destination, slug);
  const intake = resolve(args.intake);

  if (!inside(destination, target)) usage('The target must be a direct child of --destination.');
  if (existsSync(target)) usage(`Refusing to overwrite existing target: ${target}`);
  if (!existsSync(STARTER)) usage(`Starter not found: ${STARTER}`);
  const intakeInfo = await pathKind(intake);
  if (!intakeInfo) usage(`Intake path not found: ${intake}`);
  if (inside(target, intake) || intake === target) usage('The intake cannot be inside the new project folder.');

  const summary = {
    client: args.name,
    starter: STARTER,
    intake,
    target,
    gitInitialised: args.git,
    externalActions: [],
  };
  if (args.dryRun) {
    console.log(JSON.stringify({ ...summary, dryRun: true }, null, 2));
    return;
  }

  await mkdir(destination, { recursive: true });
  await mkdir(target, { recursive: false });
  await copyDirectoryContents(STARTER, target);

  const rawIntake = join(target, 'intake', 'raw-client-files');
  await mkdir(rawIntake, { recursive: true });
  if (intakeInfo.isDirectory()) {
    await copyDirectoryContents(intake, rawIntake);
  } else {
    await copyFile(intake, join(rawIntake, basename(intake)));
  }

  await Promise.all([
    mkdir(join(target, 'intake', 'working-notes'), { recursive: true }),
    mkdir(join(target, 'docs', 'qa'), { recursive: true }),
    mkdir(join(target, 'docs', 'assets'), { recursive: true }),
    mkdir(join(target, 'docs', 'approval'), { recursive: true }),
    mkdir(join(target, 'site'), { recursive: true }),
    mkdir(join(target, 'brochure'), { recursive: true }),
  ]);

  for (const [template, output] of CANONICAL_DOCS) {
    await copyFile(join(target, 'docs', 'templates', template), join(target, 'docs', output));
  }
  await writeFile(join(target, 'docs', 'qa', 'quality-loop.md'), qualityLoop(args.name), 'utf8');
  await writeFile(
    join(target, 'intake', 'working-notes', 'bootstrap.md'),
    `# Bootstrap record\n\n- Client: ${args.name}\n- Intake copied from: ${intake}\n- Starter: ${STARTER}\n- Project root: ${target}\n- Provider actions: none\n\nComplete the core docs and asset manifest before implementation.\n`,
    'utf8',
  );
  const gitignore = join(target, '.gitignore');
  if (!existsSync(gitignore) || (await lstat(gitignore)).size === 0) {
    await writeFile(gitignore, 'node_modules/\ndist/\n.env\n.env.*\n!.env.example\n.DS_Store\n', 'utf8');
  }
  if (args.git) execFileSync('git', ['init', '--quiet', target], { stdio: 'inherit' });

  console.log(JSON.stringify({ ...summary, canonicalDocs: CANONICAL_DOCS.map(([, output]) => `docs/${output}`), qualityLoop: 'docs/qa/quality-loop.md' }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
