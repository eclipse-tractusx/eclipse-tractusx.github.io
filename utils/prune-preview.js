#!/usr/bin/env node
/********************************************************************************
 * Copyright (c) 2026 Contributors to the Eclipse Foundation
 *
 * See the NOTICE file(s) distributed with this work for additional
 * information regarding copyright ownership.
 *
 * This program and the accompanying materials are made available under the
 * terms of the Apache License, Version 2.0 which is available at
 * https://www.apache.org/licenses/LICENSE-2.0.
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations
 * under the License.
 *
 * SPDX-License-Identifier: Apache-2.0
 ********************************************************************************/

/*
 * Shrinks the build of a pull request preview to the pages the pull request
 * changes. Run it after `npm run build`, from the repository root:
 *
 *   node utils/prune-preview.js --changed-files <file> [--scope focused|full] [--build build] [--generated .docusaurus]
 *
 * <file> lists the changed files of the pull request, one path per line.
 *
 * Every page that has a source file (docs, KIT docs, blog posts, Markdown pages,
 * React pages) is removed from the build unless the pull request affects it. Its
 * page chunks and the images and static files that only it uses are removed as
 * well. Pages that a content plugin derives from its files (blog lists, tags,
 * archives, generated category indexes, RSS and Atom feeds) are kept only if the
 * pull request changes the content of that plugin. Even then, the further list
 * pages (page/2, single tags, authors) are removed: they repeat the posts of the
 * first list page and carry all their images. The home page is always kept, so
 * the root of the preview opens.
 *
 * A removed page is not lost: GitHub Pages answers the missing path with the
 * 404.html of the production site, which sends the visitor to the same page on
 * the live website (see previewFallbackScript in docusaurus.config.js). Client
 * side navigation to a removed page fails to load its chunk, and Docusaurus then
 * reloads the page, which ends in the same redirect.
 *
 * Which pages are kept:
 * - A changed Markdown file or React page (src/pages) keeps its own page. Any
 *   other changed file inside a content folder (an image, a partial) keeps the
 *   pages of its folder.
 * - A page that imports a changed file, directly or through other files, is
 *   kept: a React page that uses a changed component, stylesheet or data file,
 *   a Markdown page that imports a changed component (see importersOf).
 * - A change inside a KIT keeps the whole KIT in that version, so reviewers can
 *   browse it. A changed versioned sidebar keeps the whole version.
 * - A change outside the content folders that no page imports (configuration,
 *   global styles, theme components, static files) can affect any page:
 *   - --scope focused (the default) keeps only the pages above. The rest of the
 *     website is too large to copy for every such pull request (several hundred
 *     MB, see .github/workflows/README.md).
 *   - --scope full keeps all pages except the released KIT versions, which are
 *     copies of older KIT states. Committers ask for it with /preview full.
 * - Changes that do not end up in the website (.github/, README.md, ...) keep
 *   nothing beyond the home page.
 *
 * Images, downloads and large static files that the pull request does not
 * change are not copied into the preview: the kept pages load them from the
 * live website, which has the very same files (see shareUnchangedAssets). A
 * file is only shared once the live website was asked and serves it: an
 * unchanged source can still be a new file of the build, for example when the
 * pull request changes how it is loaded (an SVG that was inlined as a React
 * component and is now emitted as an image).
 *
 * The kept pages that the pull request affects are written to
 * <build>/.preview-pages.json, so the deployment can link them.
 * <build>/.preview-info.json tells the preview comment the scope and how many
 * changed files outside the content folders no kept page uses ("unseen"), so it
 * can point to /preview full.
 */

const fs = require('fs');
const path = require('path');

const CONTENT_DIRS = [
  'docs',
  'documentation',
  'community',
  'blog',
  'blog-changelog',
  'blog-meeting-minutes',
  'docs-kits',
  'src/pages',
];
const VERSIONED_KIT_DOCS = /^docs-kits_versioned_docs\/version-([^/]+)\//;
const VERSIONED_KIT_SIDEBAR = /^docs-kits_versioned_sidebars\/version-(.+)-sidebars\.json$/;
// Files that are not part of the website.
const IGNORED = [
  /^\.github\//,
  /^\.husky\//,
  /^\.claude\//,
  /^scripts\//,
  /^docs-kits\/kit-template\//,
  /^[^/]+\.md$/,
  /^(LICENSE|NOTICE|DEPENDENCIES|REUSE\.toml)/,
  /^\.(gitignore|gitattributes|markdownlint[^/]*|tractusx|nvmrc)$/,
  /\.license$/,
];
// Static files below this size are always kept, they hardly matter for the size.
const STATIC_KEEP_BELOW_BYTES = 64 * 1024;
const FEED_FILES = ['atom.xml', 'rss.xml', 'feed.json', 'atom.xsl', 'rss.xsl'];
const TEXT_FILES = /\.(html|js|mjs|css|json|xml|txt|webmanifest|svg)$/;

// Source folders whose files can import each other (see importersOf).
const SOURCE_DIRS = [
  'src',
  'data',
  'utils',
  ...CONTENT_DIRS.filter((dir) => !dir.startsWith('src/')),
  'docs-kits_versioned_docs',
];
const IMPORTING_FILE = /\.(js|jsx|ts|tsx|mjs|cjs|md|mdx|css|scss|sass)$/;
const RESOLVE_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mdx', '.md', '.json', '.scss'];
const RESOLVE_SUFFIXES = ['', ...[...RESOLVE_EXTENSIONS, '.css'].flatMap((ext) => [ext, `/index${ext}`])];
// import ... from '...', export ... from '...' and import '...' at the start of
// a line (also in MDX, where prose may contain the word "import"), import('...'),
// require('...'), and @import / @use / @forward of stylesheets.
const IMPORT_STATEMENT =
  /(?:^[ \t]*import\s+(?:[\w*{}\s,$]+?\s+from\s+)?|^[ \t]*export\s+[\w*{}\s,$]+?\s+from\s+|\b(?:require|import)\s*\(\s*|@(?:import|use|forward)\s+)(['"])([^'"\n]+)\1/gm;

function parseArgs(argv) {
  const args = { build: 'build', generated: '.docusaurus', static: 'static', scope: 'focused', 'live-url': '' };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    if (
      !['build', 'generated', 'static', 'changed-files', 'scope', 'live-url'].includes(key) ||
      argv[i + 1] === undefined
    ) {
      throw new Error(`Unknown or incomplete argument: ${argv[i]}`);
    }
    args[key] = argv[i + 1];
  }
  if (!args['changed-files']) {
    throw new Error('Missing --changed-files <file>');
  }
  if (!['focused', 'full'].includes(args.scope)) {
    throw new Error(`--scope must be "focused" or "full", not "${args.scope}"`);
  }
  return args;
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) {
    return files;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function toPosix(file) {
  return file.split(path.sep).join('/');
}

function trimSlash(route) {
  return route.length > 1 ? route.replace(/\/+$/, '') : route;
}

// Returns the folder that is kept as a whole when a file in it changes: the KIT
// folder for KIT docs, otherwise null.
function kitUnit(file) {
  const versioned = file.match(/^(docs-kits_versioned_docs\/version-[^/]+\/)(.*)$/);
  const [prefix, rest] = versioned ? [versioned[1], versioned[2]] : file.startsWith('docs-kits/') ? ['docs-kits/', file.slice(10)] : [null, null];
  if (prefix === null) {
    return null;
  }
  const kit = rest.match(/^kits\/[^/]+\//);
  return { version: prefix, unit: kit ? prefix + kit[0] : prefix };
}

function classifyChanges(changedFiles) {
  const result = { siteWide: [], kitUnits: new Set(), files: new Set(), folders: new Set() };
  for (const file of changedFiles) {
    if (IGNORED.some((pattern) => pattern.test(file))) {
      continue;
    }
    const sidebar = file.match(VERSIONED_KIT_SIDEBAR);
    if (sidebar) {
      result.kitUnits.add(`docs-kits_versioned_docs/version-${sidebar[1]}/`);
      continue;
    }
    const kit = kitUnit(file);
    if (kit) {
      result.kitUnits.add(kit.unit);
      continue;
    }
    const contentDir = CONTENT_DIRS.find((dir) => file.startsWith(`${dir}/`));
    if (!contentDir) {
      result.siteWide.push(file);
    } else if (/\.mdx?$/.test(file) && !path.posix.basename(file).startsWith('_')) {
      result.files.add(file);
    } else if (contentDir === 'src/pages') {
      // A React page, or a file that React pages import: the pages that use it
      // are found through their imports (see importersOf).
      result.files.add(file);
    } else {
      // Images and partials are used by the pages next to them. If the file
      // sits in a sub folder such as img/ or assets/, use its parent folder.
      let folder = path.posix.dirname(file);
      if (folder !== contentDir && /^(img|images|assets|resources|static|_.*)$/.test(path.posix.basename(folder))) {
        folder = path.posix.dirname(folder);
      }
      result.folders.add(`${folder}/`);
    }
  }
  return result;
}

// The content folder a source file belongs to: versioned KIT docs belong to docs-kits.
function contentRoot(source) {
  if (VERSIONED_KIT_DOCS.test(source)) {
    return 'docs-kits';
  }
  return CONTENT_DIRS.find((dir) => source.startsWith(`${dir}/`)) || null;
}

function touchesContentRoot(root, changes) {
  if (changes.everything) {
    return true;
  }
  const changed = [...changes.kitUnits, ...changes.files, ...changes.folders];
  return changed.some((file) => contentRoot(file) === root);
}

function commonRoutePrefix(routes) {
  const [first, ...rest] = routes.map((route) => route.split('/'));
  let length = first.length;
  for (const parts of rest) {
    let i = 0;
    while (i < length && parts[i] === first[i]) {
      i += 1;
    }
    length = i;
  }
  return first.slice(0, length).join('/');
}

// Maps the route prefix of every content plugin (for example /blog or
// /community/meeting-minutes) to its content folder, so pages without a source
// file can be assigned to the plugin that derives them.
function contentRootPrefixes(sources, homeRoute) {
  const routesByRoot = new Map();
  for (const [route, source] of sources) {
    const root = contentRoot(source);
    if (root && root !== 'src/pages') {
      routesByRoot.set(root, [...(routesByRoot.get(root) || []), route]);
    }
  }
  const prefixes = [];
  for (const [root, routes] of routesByRoot) {
    const prefix = commonRoutePrefix(routes);
    if (prefix.length > homeRoute.length) {
      prefixes.push({ prefix, root });
    }
  }
  return prefixes.sort((a, b) => b.prefix.length - a.prefix.length);
}

// Returns the plugin prefix a page without a source file lives under, or null.
function derivedPagePrefix(route, prefixes) {
  return prefixes.find(({ prefix }) => route === prefix || route.startsWith(`${prefix}/`)) || null;
}

const FURTHER_LIST_PAGE = /(^|\/)(page\/\d+|tags\/.+|authors\/.+)$/;

// changes.everything: a full preview of a change outside the content folders.
// changes.importers: the source files that import a changed file.
function isAffected(source, changes) {
  if (changes.importers?.has(source)) {
    return true;
  }
  const kit = kitUnit(source);
  if (kit) {
    if (changes.kitUnits.has(kit.unit) || changes.kitUnits.has(kit.version)) {
      return true;
    }
    // Site-wide changes are shown on the unreleased KIT version only.
    return Boolean(changes.everything) && kit.version === 'docs-kits/';
  }
  if (changes.everything || changes.files.has(source)) {
    return true;
  }
  return [...changes.folders].some((folder) => source.startsWith(folder));
}

// Returns the import graph of the source folders: every file that imports
// something, mapped to the repository files it imports. Only imports that
// resolve to a file of the repository count (relative paths and @site/...).
function readImportGraph(rootDir) {
  const files = SOURCE_DIRS.flatMap((dir) => walk(path.join(rootDir, dir))).map((file) =>
    toPosix(path.relative(rootDir, file)),
  );
  const known = new Set(files);
  const resolve = (from, spec) => {
    let base;
    if (spec.startsWith('@site/')) {
      base = spec.slice('@site/'.length);
    } else if (spec.startsWith('./') || spec.startsWith('../')) {
      base = path.posix.join(path.posix.dirname(from), spec);
    } else {
      return null;
    }
    base = base.replace(/[?#].*$/, '');
    for (const suffix of RESOLVE_SUFFIXES) {
      if (known.has(base + suffix)) {
        return base + suffix;
      }
    }
    // Sass partials: @use 'colors' loads _colors.scss.
    const partial = path.posix.join(path.posix.dirname(base), `_${path.posix.basename(base)}`);
    return ['.scss', '.sass'].map((ext) => partial + ext).find((candidate) => known.has(candidate)) || null;
  };
  const graph = new Map();
  for (const file of files) {
    if (!IMPORTING_FILE.test(file)) {
      continue;
    }
    const imports = new Set();
    for (const match of fs.readFileSync(path.join(rootDir, file), 'utf8').matchAll(IMPORT_STATEMENT)) {
      const target = resolve(file, match[2]);
      if (target && target !== file) {
        imports.add(target);
      }
    }
    if (imports.size > 0) {
      graph.set(file, imports);
    }
  }
  return graph;
}

// Returns the files that import one of the given files, directly or through
// other files, including the given files themselves.
function importersOf(files, graph) {
  const importedBy = new Map();
  for (const [file, imports] of graph) {
    for (const target of imports) {
      importedBy.set(target, [...(importedBy.get(target) || []), file]);
    }
  }
  const result = new Set(files);
  const queue = [...files];
  while (queue.length > 0) {
    for (const importer of importedBy.get(queue.pop()) || []) {
      if (!result.has(importer)) {
        result.add(importer);
        queue.push(importer);
      }
    }
  }
  return result;
}

// Maps the chunk name of every page component to its file, for example
// "__comp---site-src-pages-kits-index-js-089-fe7" to "src/pages/Kits/index.js".
// React pages have no metadata with their source, only this component.
function readComponentSources(generatedDir) {
  const registry = path.join(generatedDir, 'registry.js');
  const components = new Map();
  if (!fs.existsSync(registry)) {
    return components;
  }
  const entry = /^\s*"([^"]+)":\s*\[\(\)\s*=>\s*import\(\/\*[^*]*\*\/\s*"@site\/([^"]+)"\)/gm;
  for (const match of fs.readFileSync(registry, 'utf8').matchAll(entry)) {
    components.set(match[1], match[2]);
  }
  return components;
}

// Maps every route of a page with a source file to that source, using the
// metadata Docusaurus generates for docs, blog posts and Markdown pages.
function readPageSources(generatedDir) {
  const sources = new Map();
  for (const file of walk(generatedDir)) {
    if (!file.endsWith('.json')) {
      continue;
    }
    let data;
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      continue;
    }
    const stack = [data];
    while (stack.length > 0) {
      const value = stack.pop();
      if (Array.isArray(value)) {
        stack.push(...value);
      } else if (value && typeof value === 'object') {
        if (typeof value.source === 'string' && value.source.startsWith('@site/') && typeof value.permalink === 'string') {
          sources.set(trimSlash(value.permalink), value.source.slice('@site/'.length));
        }
        stack.push(...Object.values(value));
      }
    }
  }
  return sources;
}

function collectChunkNames(value, names = new Set()) {
  if (typeof value === 'string') {
    names.add(value);
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((child) => collectChunkNames(child, names));
  }
  return names;
}

function retainAncestorChunks(routesChunkNames, keptRoutes, keptChunkNames) {
  const ancestors = new Set();
  for (const route of keptRoutes) {
    let ancestor = route;
    while (ancestor) {
      ancestors.add(ancestor);
      ancestor = ancestor.slice(0, ancestor.lastIndexOf('/'));
    }
  }
  for (const [key, chunks] of Object.entries(routesChunkNames)) {
    const route = trimSlash(key.replace(/-[0-9a-f]{3}$/, ''));
    if (ancestors.has(route)) {
      collectChunkNames(chunks, keptChunkNames);
    }
  }
}

function chunkFiles(chunkNames, manifest) {
  const files = new Set();
  for (const name of chunkNames) {
    for (const id of manifest.origins[name] || []) {
      const asset = manifest.assets[id] || {};
      for (const entry of [...(asset.js || []), ...(asset.css || [])]) {
        files.add(entry.file);
      }
    }
  }
  return files;
}

function htmlFileOf(route, baseUrl, buildDir) {
  const relative = route.slice(baseUrl.length).replace(/\/+$/, '');
  const candidates = relative ? [path.join(relative, 'index.html'), `${relative}.html`] : ['index.html'];
  return candidates.map((candidate) => path.join(buildDir, candidate)).find((file) => fs.existsSync(file));
}

function removeEmptyDirs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      removeEmptyDirs(path.join(dir, entry.name));
    }
  }
  if (fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
  }
}

function sizeOf(files) {
  return files.reduce((total, file) => total + fs.statSync(file).size, 0);
}

function megabytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const ESCAPE = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Webpack names images, files and media after their content
// ([name]-[contenthash].[ext]), so an unchanged source file ends up under the
// same path on the live website.
const HASHED_ASSET = /^assets\/(?:images|files|medias)\/(.+)-[0-9a-f]{8,}(\.[^./]+)$/;

// Returns true if the build file (relative to the build folder) comes from a
// file that the pull request changes, so the live website does not have it.
function isChangedAsset(relative, changedFiles, changedBasenames) {
  const hashed = relative.match(HASHED_ASSET);
  if (hashed) {
    return changedBasenames.has(`${path.posix.basename(hashed[1])}${hashed[2]}`.toLowerCase());
  }
  if (relative.startsWith('assets/')) {
    // Not a content hashed asset: never assume the live website has it.
    return true;
  }
  return changedFiles.has(`static/${relative}`);
}

// Build paths (relative to the build folder) of the candidates whose source the
// pull request does not change.
function unchangedAssets(buildDir, candidates, changedFiles) {
  const changedBasenames = new Set([...changedFiles].map((file) => path.posix.basename(file).toLowerCase()));
  return candidates
    .map((file) => toPosix(path.relative(buildDir, file)))
    .filter((relative) => !isChangedAsset(relative, changedFiles, changedBasenames));
}

// Asks the live website which of the build paths it serves (HTTP HEAD, a few
// requests at a time). A path that fails or does not answer with 2xx is left
// out, so it stays in the preview: copying a file too many is cheap, a missing
// image is not.
async function findLiveFiles(liveUrl, relatives, { concurrency = 16, timeoutMs = 15000 } = {}) {
  const base = liveUrl.endsWith('/') ? liveUrl : `${liveUrl}/`;
  const live = new Set();
  const queue = [...relatives];
  const worker = async () => {
    while (queue.length > 0) {
      const relative = queue.shift();
      try {
        const response = await fetch(new URL(encodeURI(relative), base), {
          method: 'HEAD',
          redirect: 'follow',
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (response.ok) {
          live.add(relative);
        }
      } catch {
        // Not reachable: keep the file in the preview.
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));
  return live;
}

// Loads the images, downloads and large static files that the pull request does
// not change from the live website instead of copying them into the preview.
// The preview is served from /pr/<number>/ on the same GitHub Pages site as the
// live website (baseUrl "/"), so a reference to <baseUrl><file> becomes /<file>.
// A file is only removed from the preview if every reference to it was
// rewritten; anything referenced in another form stays in the preview.
//
// A preview that loads a file from the live website shows it as long as the
// live website has it: once main changes that file, older previews show the
// new version, or none if it was removed.
//
// liveFiles (optional) is the set of build paths the live website serves (see
// findLiveFiles). When it is given, a file that is not in it stays in the
// preview even if its source is unchanged.
function shareUnchangedAssets(buildDir, baseUrl, candidates, changedFiles, liveFiles) {
  const shared = new Map();
  for (const relative of unchangedAssets(buildDir, candidates, changedFiles)) {
    if (!liveFiles || liveFiles.has(relative)) {
      shared.set(relative, { file: path.join(buildDir, relative), total: 0, rewritten: 0 });
    }
  }
  if (shared.size === 0) {
    return { removed: [], bytes: 0 };
  }

  const pathPattern = '[^"\'`()\\s\\\\?#<>,]+';
  // Webpack's public path at runtime (publicPath + "assets/..."), and the
  // absolute <baseUrl>file form used in HTML, CSS and JSON.
  const runtimeReference = new RegExp(`\\b[A-Za-z_$][\\w$]*\\.p\\s*\\+\\s*(["'])(${pathPattern})\\1`, 'g');
  const absoluteReference = new RegExp(`${ESCAPE(baseUrl)}(${pathPattern})`, 'g');
  const topFolders = [...new Set([...shared.keys()].map((relative) => relative.split('/')[0]))];
  const anyReference = new RegExp(`(?:${topFolders.map(ESCAPE).join('|')})/${pathPattern}`, 'g');
  // References may be URI encoded (spaces in file names).
  const lookup = (relative) => {
    if (shared.has(relative)) {
      return shared.get(relative);
    }
    try {
      return shared.get(decodeURI(relative));
    } catch {
      return undefined;
    }
  };

  const textFiles = walk(buildDir).filter((file) => TEXT_FILES.test(file));
  // First count every reference, so a file referenced in a form that is not
  // rewritten is not removed.
  for (const file of textFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const match of content.matchAll(anyReference)) {
      const entry = lookup(match[0]);
      if (entry) {
        entry.total += 1;
      }
    }
  }
  for (const file of textFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rewritten = content
      .replace(runtimeReference, (match, quote, relative) => {
        const entry = lookup(relative);
        if (!entry) {
          return match;
        }
        entry.rewritten += 1;
        return `${quote}/${relative}${quote}`;
      })
      .replace(absoluteReference, (match, relative) => {
        const entry = lookup(relative);
        if (!entry) {
          return match;
        }
        entry.rewritten += 1;
        return `/${relative}`;
      });
    if (rewritten !== content) {
      fs.writeFileSync(file, rewritten);
    }
  }

  const removed = [];
  let bytes = 0;
  for (const entry of shared.values()) {
    if (entry.total > 0 && entry.rewritten >= entry.total) {
      bytes += fs.statSync(entry.file).size;
      fs.rmSync(entry.file, { force: true });
      removed.push(entry.file);
    }
  }
  return { removed, bytes };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const buildDir = path.resolve(args.build);
  const generatedDir = path.resolve(args.generated);
  const changedFiles = fs
    .readFileSync(args['changed-files'], 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const config = fs.readFileSync(path.join(generatedDir, 'docusaurus.config.mjs'), 'utf8');
  const baseUrl = (config.match(/"baseUrl":\s*"([^"]+)"/) || [])[1];
  const liveUrl = args['live-url'] || (config.match(/"url":\s*"([^"]+)"/) || [])[1];
  if (!baseUrl || baseUrl === '/') {
    throw new Error('Refusing to prune a build with baseUrl "/": only pull request previews may be pruned.');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(generatedDir, 'client-manifest.json'), 'utf8'));
  const routesChunkNames = JSON.parse(fs.readFileSync(path.join(generatedDir, 'routesChunkNames.json'), 'utf8'));
  const sources = readPageSources(generatedDir);
  const components = readComponentSources(generatedDir);
  const changes = classifyChanges(changedFiles);
  const homeRoute = trimSlash(baseUrl);
  const prefixes = contentRootPrefixes(sources, homeRoute);

  // A focused preview keeps the pages whose own source changes, or that import
  // a changed file (a component, a stylesheet, data), also for changes outside
  // the content folders. A full preview keeps every page for such changes.
  const graph = readImportGraph(process.cwd());
  changes.everything = args.scope === 'full' && changes.siteWide.length > 0;
  changes.importers = importersOf(changedFiles, graph);
  // Pages (React pages and Markdown) that a changed file outside the content
  // folders is used by. Files used by none of them (configuration, global
  // styles, static files, ...) can only be seen on other pages in a full preview.
  const pageSources = new Set([
    ...sources.values(),
    ...[...components.values()].filter((file) => file.startsWith('src/pages/')),
  ]);
  const unseen = changes.siteWide.filter(
    (file) => ![...importersOf([file], graph)].some((importer) => pageSources.has(importer)),
  );

  const sizeBefore = sizeOf(walk(buildDir));
  const keptChunkNames = new Set();
  const prunedChunkNames = new Set();
  const prunedRoutes = new Set();
  const keptRoutes = new Set();
  const affectedPages = new Set();

  for (const [key, chunks] of Object.entries(routesChunkNames)) {
    const route = trimSlash(key.replace(/-[0-9a-f]{3}$/, ''));
    const component = components.get(chunks.__comp);
    const reactPage =
      component?.startsWith('src/pages/') && !/\.mdx?$/.test(component) ? component : undefined;
    const source = sources.get(route) ?? reactPage;
    let keep;
    if (source !== undefined) {
      keep = isAffected(source, changes);
      if (keep) {
        affectedPages.add(route.slice(homeRoute.length) || '/');
      }
      // The home page is always kept, so the root of the preview opens.
      keep = keep || route === homeRoute;
    } else if (route === homeRoute) {
      keep = true;
    } else {
      const plugin = derivedPagePrefix(route, prefixes);
      if (plugin === null) {
        keep = changes.everything;
      } else {
        keep = touchesContentRoot(plugin.root, changes) && !FURTHER_LIST_PAGE.test(route.slice(plugin.prefix.length + 1));
      }
    }
    collectChunkNames(chunks, keep ? keptChunkNames : prunedChunkNames);
    if (keep) {
      keptRoutes.add(route);
    } else {
      prunedRoutes.add(route);
    }
  }

  // Kept pages also load their parent routes' components and context.
  retainAncestorChunks(routesChunkNames, keptRoutes, keptChunkNames);

  // Page chunks that only removed pages use.
  const keptChunks = chunkFiles(keptChunkNames, manifest);
  const removedChunks = [...chunkFiles(prunedChunkNames, manifest)]
    .filter((file) => !keptChunks.has(file))
    .map((file) => path.join(buildDir, file));
  const removedPages = [...prunedRoutes].map((route) => htmlFileOf(route, baseUrl, buildDir)).filter(Boolean);
  // Blog feeds contain the full posts, with their images.
  for (const { prefix, root } of prefixes) {
    if (!touchesContentRoot(root, changes)) {
      const dir = path.join(buildDir, prefix.slice(homeRoute.length));
      removedPages.push(...FEED_FILES.map((name) => path.join(dir, name)).filter((file) => fs.existsSync(file)));
    }
  }
  [...removedChunks, ...removedPages].forEach((file) => fs.rmSync(file, { force: true }));

  // Images, downloads and static files that no remaining file refers to.
  const staticDirs = fs.existsSync(args.static)
    ? fs.readdirSync(args.static, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];
  const referencePattern = new RegExp(
    `(?:assets/(?:images|files|medias)|${staticDirs.map((dir) => dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') || '(?!)'})/[^"'\`()\\s\\\\?#<>,]+`,
    'g',
  );
  const referenced = new Set();
  for (const file of walk(buildDir)) {
    if (TEXT_FILES.test(file)) {
      for (const match of fs.readFileSync(file, 'utf8').matchAll(referencePattern)) {
        referenced.add(match[0]);
        try {
          referenced.add(decodeURI(match[0]));
        } catch {
          // Not URI encoded.
        }
      }
    }
  }
  const unreferenced = [];
  const candidates = [
    ...['images', 'files', 'medias'].flatMap((dir) => walk(path.join(buildDir, 'assets', dir))),
    ...staticDirs.flatMap((dir) => walk(path.join(buildDir, dir)).filter((file) => fs.statSync(file).size >= STATIC_KEEP_BELOW_BYTES)),
  ];
  for (const file of candidates) {
    const relative = toPosix(path.relative(buildDir, file));
    if (!referenced.has(relative) && !referenced.has(encodeURI(relative))) {
      unreferenced.push(file);
    }
  }
  unreferenced.forEach((file) => fs.rmSync(file, { force: true }));
  const removedSet = new Set(unreferenced);
  const remaining = candidates.filter((file) => !removedSet.has(file) && fs.existsSync(file));
  const unchanged = unchangedAssets(buildDir, remaining, new Set(changedFiles));
  const liveFiles = liveUrl ? await findLiveFiles(liveUrl, unchanged) : new Set();
  const notLive = unchanged.filter((relative) => !liveFiles.has(relative));
  if (notLive.length > 0) {
    console.log(`Keeping ${notLive.length} unchanged images and files that ${liveUrl || 'the live website'} does not serve, for example ${notLive.slice(0, 3).join(', ')}.`);
  }
  const sharedAssets = shareUnchangedAssets(buildDir, baseUrl, remaining, new Set(changedFiles), liveFiles);
  removeEmptyDirs(buildDir);

  const pages = [...affectedPages].sort();
  fs.writeFileSync(path.join(buildDir, '.preview-pages.json'), `${JSON.stringify(pages, null, 2)}\n`);
  // Read by the preview comment: whether other pages could show changes that
  // this preview leaves out.
  const info = {
    scope: args.scope,
    outsideContent: changes.siteWide.length,
    unseen: changes.everything ? 0 : unseen.length,
  };
  fs.writeFileSync(path.join(buildDir, '.preview-info.json'), `${JSON.stringify(info, null, 2)}\n`);

  const sizeAfter = sizeOf(walk(buildDir));
  if (changes.everything) {
    console.log(
      `Full preview of changes outside the content folders, for example ${changes.siteWide[0]}: keeping all pages except the released KIT versions.`,
    );
  } else if (unseen.length > 0) {
    console.log(
      `Focused preview: ${unseen.length} changed files outside the content folders are used by no page of their own, so other pages that they may change are not kept. For example:`,
    );
    unseen.slice(0, 10).forEach((file) => console.log(`  ${file}`));
  }
  console.log(`Pages affected by the pull request: ${pages.length}`);
  console.log(`Removed ${removedPages.length} pages, ${removedChunks.length} page chunks and ${unreferenced.length} unused images and files.`);
  console.log(`Loading ${sharedAssets.removed.length} unchanged images and files (${megabytes(sharedAssets.bytes)}) from the live website.`);
  console.log(`Preview size: ${megabytes(sizeBefore)} -> ${megabytes(sizeAfter)}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}

module.exports = {
  classifyChanges,
  isAffected,
  commonRoutePrefix,
  shareUnchangedAssets,
  findLiveFiles,
  readImportGraph,
  importersOf,
  retainAncestorChunks,
};
