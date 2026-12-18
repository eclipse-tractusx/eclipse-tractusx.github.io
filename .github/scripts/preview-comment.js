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
 * Writes the preview comment of a pull request. Every pull request has at most
 * one such comment, recognized by MARKER. It always shows the current state of
 * the preview: building (with the progress of the build of a push), published
 * (with the commit it was built from), not published (no space) or removed
 * (and why).
 *
 * Used with actions/github-script by "Deploy pull request preview" and "Remove
 * pull request preview" and "Pull request preview progress", all from the
 * default branch:
 *
 *   const preview = require(`${process.env.GITHUB_WORKSPACE}/tools/.github/scripts/preview-comment.js`);
 *   await preview.update({ github, context, prNumber, state: 'published', ... });
 */

const fs = require('fs');

const MARKER = '<!-- pr-preview-comment -->';
const SHA_MARKER = /<!-- pr-preview-sha: ([0-9a-f]{40}) -->/;
// While a push is built, the comment remembers the state it showed before, so
// the deployment still sees it (for example "no-space", which is only
// announced once).
const PREVIOUS_STATE_MARKER = /<!-- pr-preview-previous-state: ([a-z-]+) -->/;
const SITE = 'https://eclipse-tractusx.github.io';
const MAX_LISTED_PAGES = 15;
const SAFE_PAGE = /^\/[A-Za-z0-9._~/%-]{0,300}$/;

// Reads the pages the preview contains from the untrusted .preview-pages.json
// of the build. Only plain paths are used, and only as links below the preview.
function readChangedPages(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(parsed) ? parsed.filter((page) => typeof page === 'string' && SAFE_PAGE.test(page) && !page.includes('..')) : [];
  } catch {
    return [];
  }
}

// Reads the scope of the preview from the untrusted .preview-info.json of the
// build (see utils/prune-preview.js): only "full" or "focused" and a count.
function readPreviewInfo(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return {
      scope: parsed?.scope === 'full' ? 'full' : 'focused',
      unseen: Number.isInteger(parsed?.unseen) && parsed.unseen > 0 ? Math.min(parsed.unseen, 100000) : 0,
    };
  } catch {
    return { scope: 'focused', unseen: 0 };
  }
}

function isSha(sha) {
  return typeof sha === 'string' && /^[0-9a-f]{40}$/.test(sha);
}

function commitLink(repo, prNumber, sha) {
  return `[\`${sha.slice(0, 7)}\`](https://github.com/${repo}/pull/${prNumber}/commits/${sha})`;
}

function spaceLine(space) {
  if (!space || !/^\d+$/.test(String(space.siteMb ?? '')) || !/^\d+$/.test(String(space.previewsMb ?? ''))) {
    return null;
  }
  const total = Number(space.siteMb) + Number(space.previewsMb);
  const limit = /^\d+$/.test(String(space.limitMb ?? '')) ? ` of ${space.limitMb} MB` : '';
  return `💾 Space on GitHub Pages: ${total} MB${limit} (website ${space.siteMb} MB, all previews ${space.previewsMb} MB)`;
}

const REMOVAL_REASONS = {
  closed: 'This pull request is closed, so its preview has been removed.',
  manual: 'The preview was removed manually with the workflow "Remove pull request preview".',
  deleted:
    'The preview was removed with `/preview delete`. Its build is kept for 90 days: comment `/preview` to publish it again without a rebuild. In a pull request into main, the next push publishes it as well.',
  evicted:
    'The preview was removed to make space on GitHub Pages for the website. Comment `/preview` or push a new commit to publish it again.',
  newer:
    'The preview was removed to make space on GitHub Pages for a newer preview: when space runs out, the oldest previews make way for the newest one. Its build is kept for 90 days: comment `/preview` to publish it again without a rebuild.',
  replaced:
    'The preview was replaced by the preview of another pull request to make space on GitHub Pages. Its build is kept for 90 days: comment `/preview` to publish it again without a rebuild.',
};

// Parses the "<pr-number>:<MB>" list of the deploy script; only plain numbers are kept.
function parsePreviews(list) {
  return String(list || '')
    .split(/\s+/)
    .map((entry) => entry.match(/^([1-9][0-9]{0,9}):([0-9]{1,7})$/))
    .filter(Boolean)
    .map(([, number, mb]) => ({ number: Number(number), mb: Number(mb) }));
}

// The table of the other previews for a preview that has no space: each row
// has the command that replaces that preview, or says that removing it alone
// does not free enough space (neededMb, when known). Returns markdown lines,
// none when there is no other preview.
function spaceTable({ prNumber, previews, neededMb, command }) {
  const others = parsePreviews(previews).filter((other) => other.number !== prNumber);
  if (others.length === 0) {
    return [];
  }
  const needed = /^\d+$/.test(String(neededMb ?? '')) ? Number(neededMb) : 0;
  const enough = others.filter((other) => other.mb >= needed);
  const lines = [
    enough.length > 0
      ? `♻️ **Make space:** comment \`${command} <number>\` to remove one of these previews and publish this one in its place (oldest first):`
      : `♻️ **Make space:** none of these previews frees enough space on its own${needed ? ` (${needed} MB are needed)` : ''}. Remove previews that are no longer needed with \`/preview delete\` in their pull requests, then comment \`/preview\` here (oldest first):`,
    '',
    '| Pull request | Size | Command |',
    '|---|---:|---|',
    ...others.map((other) =>
      `| #${other.number} | ${other.mb} MB | ${other.mb >= needed ? `\`${command} ${other.number}\`` : `too small alone (${needed} MB needed)`} |`),
    '',
  ];
  if (enough.length > 0) {
    lines.push('A preview that is no longer needed can also be removed with `/preview delete` in its own pull request; then comment `/preview` here.', '');
  }
  return lines;
}

// Returns the comment for a state:
//   published  the preview is online (needs headSha, pagesFile)
//   no-space   the preview does not fit into the free space of GitHub Pages
//   removed    the preview was removed (needs reason: closed, manual, deleted,
//              evicted, newer or replaced; replacedBy names the pull request for newer
//              and replaced)
// pagesPending marks a published preview that GitHub Pages did not serve yet.
// infoFile (published) and scope (no-space) tell a full preview (/preview full)
// from the focused one.
function render({ repo, prNumber, state, headSha, previousSha, previousState, progress, runUrl, pagesFile, infoFile, scope, previewMb, space, reason, replacedBy, previews, neededMb, pagesPending = false, now = new Date() }) {
  const url = `${SITE}/pr/${prNumber}/`;
  // The state marker tells the next deployment what the comment showed before.
  const lines = [MARKER, `<!-- pr-preview-state: ${state} -->`, '## 🔍 Pull request preview', ''];
  const sha = isSha(headSha) ? headSha : null;
  const build = runUrl ? ` · [build](${runUrl})` : '';
  const updated = `🕒 ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;

  if (state === 'building') {
    // progress: the Markdown of renderProgress. The preview of an earlier
    // commit stays online until the deployment replaces it, and its commit
    // marker is kept, so /preview status still knows what is online.
    lines.splice(2, 0, `<!-- pr-preview-previous-state: ${/^[a-z-]+$/.test(previousState || '') ? previousState : 'none'} -->`);
    lines.push(String(progress || ''), '');
    const online = previousState === 'published' && isSha(previousSha);
    if (online) {
      lines.push(`🌐 The preview of the previous commit ${commitLink(repo, prNumber, previousSha)} stays online at ${url} until this one is published.`, '');
    }
    lines.push('> This comment follows the build of the latest push and shows the preview link once it is published.');
    if (online) {
      lines.push('', `<!-- pr-preview-sha: ${previousSha} -->`);
    }
    return lines.join('\n');
  } else if (state === 'published') {
    const pages = readChangedPages(pagesFile);
    lines.push(`🌐 **Preview URL:** ${url}`, '');
    if (pagesPending) {
      lines.push('⏳ The preview is pushed, but GitHub Pages did not serve it yet. If the link shows an older state or "Page not found", wait a few minutes.', '');
    }
    if (sha) {
      lines.push(`📌 **Commit:** ${commitLink(repo, prNumber, sha)} · ${updated}${build}`, '');
    }
    const info = readPreviewInfo(infoFile);
    if (info.scope === 'full') {
      lines.push(
        '📚 **Full preview** (`/preview full`): it contains every page, not only the ones this pull request changes. The next push publishes the focused preview again.',
        '',
      );
    }
    const intro =
      info.scope === 'full'
        ? 'The pages this pull request changes:'
        : 'The preview only contains the pages this pull request changes:';
    lines.push(pages.length > 0 ? intro : 'This pull request does not change any page of the website.');
    if (pages.length > 0) {
      lines.push('', ...pages.slice(0, MAX_LISTED_PAGES).map((page) => `- [\`${page}\`](${url}${page.slice(1)})`));
      if (pages.length > MAX_LISTED_PAGES) {
        lines.push(`- … and ${pages.length - MAX_LISTED_PAGES} more`);
      }
    }
    if (info.scope === 'focused' && info.unseen > 0) {
      const files = info.unseen === 1 ? '1 file' : `${info.unseen} files`;
      lines.push(
        '',
        `🔎 **Focused preview:** this pull request also changes ${files} outside the content folders that none of these pages uses (configuration, global styles, theme, static files, ...). They may change other pages too, which this preview leaves out. Committers can comment \`/preview full\` for a preview with every page; it is several hundred MB.`,
      );
    }
    lines.push(
      '',
      '> All other pages of the preview open on the live website. This comment is updated on every push and shows the commit the preview was built from. The preview is removed once the pull request is closed, or earlier if GitHub Pages needs the space. Committers can publish it again with `/preview`.',
    );
  } else if (state === 'no-space') {
    lines.push(
      `The preview of this commit has ${previewMb} MB and does not fit into the space that GitHub Pages has left${/^\d+$/.test(String(neededMb ?? '')) ? ` (it needs ${neededMb} MB more)` : ''}, so it is not published.`,
      '',
    );
    // A full preview is built again by its replace command.
    const command = scope === 'full' ? '/preview full replace' : '/preview replace';
    if (scope === 'full') {
      lines.push(
        'This was a full preview (`/preview full`). Comment `/preview` to publish the focused preview instead, which is much smaller.',
        '',
      );
    }
    lines.push(...spaceTable({ prNumber, previews, neededMb, command }));
    if (sha) {
      lines.push(`📌 **Commit:** ${commitLink(repo, prNumber, sha)} · ${updated}${build}`, '');
    }
    lines.push(
      `📦 Download the \`pr-preview\` artifact of the ${runUrl ? `[build](${runUrl})` : 'build'} and serve it locally, or build the preview locally as described in the README. Any older preview of this pull request has been removed, so no outdated state is shown.`,
    );
  } else if (state === 'removed') {
    lines.push(REMOVAL_REASONS[reason] || REMOVAL_REASONS.manual, '');
    if (['replaced', 'newer'].includes(reason) && Number.isInteger(replacedBy)) {
      lines.push(`It was replaced by the preview of #${replacedBy}.`, '');
    }
    const last = isSha(previousSha) ? ` · last preview: ${commitLink(repo, prNumber, previousSha)}` : '';
    lines.push(`🗑️ Removed on ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC${last}`);
  } else {
    throw new Error(`Unknown preview state: ${state}`);
  }

  const spaceInfo = spaceLine(space);
  if (spaceInfo) {
    lines.push('', spaceInfo);
  }
  if (state === 'published' && sha) {
    lines.push('', `<!-- pr-preview-sha: ${sha} -->`);
  }
  return lines.join('\n');
}

// The state the preview comment shows now, as written by its state marker
// ("building" included), or null without a comment.
async function currentState({ github, context, prNumber }) {
  const { owner, repo } = context.repo;
  const existing = await findComment(github, owner, repo, prNumber);
  return existing ? String(existing.body).match(/<!-- pr-preview-state: ([a-z-]+) -->/)?.[1] || 'unknown' : null;
}

async function findComment(github, owner, repo, prNumber) {
  const comments = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number: prNumber, per_page: 100 });
  return comments.find((comment) => comment.body?.startsWith(MARKER));
}

// Creates or updates the preview comment. With create: false, a missing comment
// is not created (for example for a pull request that never had a preview).
// The pull request has this label while its preview is on GitHub Pages, so the
// list of pull requests shows which previews are online. Every state other than
// published means that gh-pages no longer has the preview (a preview that does
// not fit is removed together with its older version).
const LABEL = 'preview';

// Adds or removes the label. A label that cannot be changed (missing
// permission) never stops the deployment.
async function syncLabel({ github, owner, repo, prNumber, online }) {
  try {
    if (online) {
      try {
        await github.rest.issues.createLabel({
          owner, repo, name: LABEL, color: '1f883d',
          description: 'A preview of this pull request is online at https://eclipse-tractusx.github.io/pr/<number>/',
        });
      } catch (error) {
        if (error.status !== 422) {
          throw error;
        }
        // 422: the label exists already.
      }
      await github.rest.issues.addLabels({ owner, repo, issue_number: prNumber, labels: [LABEL] });
    } else {
      await github.rest.issues.removeLabel({ owner, repo, issue_number: prNumber, name: LABEL });
    }
  } catch (error) {
    if (error.status !== 404) {
      console.log(`Could not ${online ? 'add' : 'remove'} the label "${LABEL}" on #${prNumber}: ${error.message}`);
    }
  }
}

// The state the preview comment showed: from its state marker, or, for a
// comment written before the marker existed, from its text.
function commentState(body) {
  const marked = String(body || '').match(/<!-- pr-preview-state: ([a-z-]+) -->/)?.[1];
  if (marked === 'building') {
    const previous = String(body).match(PREVIOUS_STATE_MARKER)?.[1];
    // 'none': there was no preview comment before this build.
    return previous === 'none' ? null : previous || 'unknown';
  }
  if (marked) {
    return marked;
  }
  return /does not fit into the space/.test(body || '') ? 'no-space' : body ? 'unknown' : null;
}

// Returns the state the comment showed before (null without a comment) and
// the link to the comment.
async function update({ github, context, prNumber, create = true, ...options }) {
  const { owner, repo } = context.repo;
  const existing = await findComment(github, owner, repo, prNumber);
  const previousSha = existing?.body?.match(SHA_MARKER)?.[1];
  const previousState = commentState(existing?.body);
  let body = render({ repo: `${owner}/${repo}`, prNumber, previousSha, previousState, ...options });
  if (options.state === 'building') {
    body = await withImageFallback(body);
  }
  let url = existing?.html_url || null;
  if (existing) {
    await github.rest.issues.updateComment({ owner, repo, comment_id: existing.id, body });
  } else if (create) {
    ({ data: { html_url: url } } = await github.rest.issues.createComment({ owner, repo, issue_number: prNumber, body }));
  }
  // While a push is built, the label keeps showing whether the preview of
  // the earlier commit is online.
  if (options.state !== 'building') {
    await syncLabel({ github, owner, repo, prNumber, online: options.state === 'published' });
  }
  return { previousState, url };
}

// Tells the pull request in a new comment that its preview was not published
// because GitHub Pages is full, with the table of previews to replace. The
// preview comment shows the same, but it is edited in place, often far up in
// the conversation, and GitHub does not notify about edits. Called only when
// the preview comment did not already show "no space", so later pushes into a
// full GitHub Pages only update the preview comment.
async function notifyNoSpace({ github, context, prNumber, headSha, previewMb, neededMb, previews, scope, commentUrl }) {
  const { owner, repo } = context.repo;
  const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: prNumber });
  if (pr.state !== 'open') {
    return;
  }
  const login = /^[A-Za-z0-9-]{1,39}(\[bot\])?$/.test(pr.user?.login || '') ? pr.user.login : null;
  const who = login ? `@${login} ` : '';
  const sha = isSha(headSha) ? ` of commit ${commitLink(`${owner}/${repo}`, prNumber, headSha)}` : '';
  const size = /^\d+$/.test(String(previewMb ?? '')) ? ` (${previewMb} MB)` : '';
  const needed = /^\d+$/.test(String(neededMb ?? '')) ? ` It needs ${neededMb} MB more.` : '';
  const command = scope === 'full' ? '/preview full replace' : '/preview replace';
  const table = spaceTable({ prNumber, previews, neededMb, command });
  const lines = [
    `💾 ${who}the preview${sha}${size} was **not published: GitHub Pages is full**.${needed}`,
    '',
    ...(table.length > 0
      ? table
      : ['There is no other preview to replace: this preview does not fit even on its own.', '']),
    `A committer can comment one of these commands here.${commentUrl ? ` The [preview comment](${commentUrl}) always shows the current state.` : ''}`,
  ];
  await github.rest.issues.createComment({ owner, repo, issue_number: prNumber, body: lines.join('\n') });
}

// Tells the author of a pull request that its preview was replaced. The preview
// comment is edited for that too, but GitHub does not notify about edits.
async function notifyReplaced({ github, context, prNumber, replacedBy }) {
  const { owner, repo } = context.repo;
  const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: prNumber });
  if (pr.state !== 'open') {
    return;
  }
  const login = /^[A-Za-z0-9-]{1,39}(\[bot\])?$/.test(pr.user?.login || '') ? pr.user.login : null;
  const who = login ? `@${login} ` : '';
  await github.rest.issues.createComment({
    owner,
    repo,
    issue_number: prNumber,
    body: `${who}the preview of this pull request was replaced by the preview of #${replacedBy} to make space on GitHub Pages. Its build is kept for 90 days, so commenting \`/preview\` here publishes it again without a rebuild (committers only).`,
  });
}

// Tells the author of a pull request that its preview was removed to stay
// within the space of GitHub Pages: for the website itself, or, with newerBy,
// for the newer preview of that pull request. The preview comment is edited
// for that too, but GitHub does not notify about edits.
async function notifyEvicted({ github, context, prNumber, newerBy }) {
  const { owner, repo } = context.repo;
  const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: prNumber });
  if (pr.state !== 'open') {
    return;
  }
  const login = /^[A-Za-z0-9-]{1,39}(\[bot\])?$/.test(pr.user?.login || '') ? pr.user.login : null;
  const who = login ? `@${login} ` : '';
  const why = Number.isInteger(newerBy)
    ? `GitHub Pages was full and the newer preview of #${newerBy} needed the space (the oldest previews make way for the newest one)`
    : 'GitHub Pages was full and the live website needed the space to be published';
  await github.rest.issues.createComment({
    owner,
    repo,
    issue_number: prNumber,
    body: `${who}the preview of this pull request was removed, because ${why}. Its build is kept for 90 days, so commenting \`/preview\` here publishes it again without a rebuild once there is space (committers only).`,
  });
}

// Parses a space separated list of pull request numbers from a workflow output.
function numbers(list) {
  return String(list || '')
    .split(/\s+/)
    .filter((number) => /^[1-9][0-9]{0,9}$/.test(number))
    .map(Number);
}

// The status comment that answers a /preview command shows the progress of
// the request. It is written by "Pull request preview command" and advanced by
// "Deploy pull request preview":
//
//   0 Request received   the command
//   1 Build              the command (started or found running)
//   2 Publish            the deployment, when it starts
//   3 GitHub Pages       the deployment, after pushing to gh-pages
//   4 Result             the deployment: link, reason or table of previews
//
// The build itself runs without write access and cannot report its progress.
const STATUS_MARKER = /^<!-- pr-preview-status:([0-9]+) -->/;
const PENDING_MARKER = '<!-- pr-preview-pending -->';
const STEP_LABELS = ['Request received', 'Build', 'Publish to `gh-pages`', 'GitHub Pages serves the preview', 'Result'];
// An animated SVG on the live website (static/img/preview/spinner.svg). GitHub
// shows images in comments and keeps SVG animations running; until the file is
// online, the alt text 🔄 is shown.
const SPINNER = `<img src="${SITE}/img/preview/spinner.svg" width="16" height="16" alt="🔄">`;
// The bar of the five steps as one image (static/img/preview/progress/), so
// all blocks have the same size: green for done steps, the step in progress
// fills up with yellow again and again, red when it failed, grey for the rest.
// The alt text is the same bar in emoji, shown until the images are online.
const progressBar = (step, failed, emoji) => {
  const file = step >= STEP_LABELS.length ? 'done' : `${failed ? 'failed' : 'step'}-${step}`;
  return `<img src="${SITE}/img/preview/progress/${file}.svg" width="116" height="20" alt="${emoji}">`;
};
const STEP_HEADINGS = ['receiving the request', 'building', 'publishing to `gh-pages`', 'waiting for GitHub Pages', 'result'];

// step: the step in progress (0 to 4), or 5 when everything is done.
// failed: the step in progress failed. links: { build, deploy } URLs.
// result: Markdown shown under the steps.
function renderProgress({ step, failed = false, headSha, links = {}, result }) {
  const total = STEP_LABELS.length;
  const bar = progressBar(step, failed,
    STEP_LABELS.map((_, i) => (i < step ? '🟩' : i === step ? (failed ? '🟥' : '🟨') : '⬜')).join(''));
  const heading =
    step >= total
      ? '**Done**'
      : `**Step ${step + 1} of ${total}:** ${failed ? 'failed while ' : ''}${STEP_HEADINGS[step]}`;
  const label = (i) => {
    if (i === 1) {
      const commit = isSha(headSha) ? ` of commit \`${headSha.slice(0, 7)}\`` : '';
      return `Build${commit}${links.build ? ` · [build log](${links.build})` : ''}`;
    }
    if (i === 2 && links.deploy) {
      return `${STEP_LABELS[i]} · [deploy log](${links.deploy})`;
    }
    return STEP_LABELS[i];
  };
  const lines = [`${bar}  ${heading}`, ''];
  STEP_LABELS.forEach((_, i) => {
    const icon = i < step ? '✅' : i === step ? (failed ? '❌' : SPINNER) : '⬜';
    lines.push(`${icon} ${label(i)}  `);
  });
  if (result) {
    lines.push('', result);
  }
  return lines.join('\n');
}

// The images in status comments are files of the live website, so a new one
// is only online once the website has been deployed after the merge. GitHub
// shows a broken image ("?") for a file that is not online, not its alt text.
// So before a comment is written, every image of the website that is not
// online is replaced by its alt text, the same thing as an emoji. A file that
// is online is remembered for the run; one that is not is checked again after
// a minute, so a long build picks it up once the website is deployed.
const imageChecks = new Map();
async function imageOnline(url) {
  const known = imageChecks.get(url);
  if (known && (known.online || Date.now() - known.at < 60000)) {
    return known.online;
  }
  let online = false;
  try {
    const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    online = response.ok && (response.headers.get('content-type') || '').startsWith('image/');
  } catch {
    online = false;
  }
  imageChecks.set(url, { online, at: Date.now() });
  return online;
}
async function withImageFallback(body) {
  const text = String(body);
  const images = [...text.matchAll(/<img\b[^>]*>/g)]
    .map(([tag]) => ({ tag, src: tag.match(/\bsrc="([^"]*)"/)?.[1], alt: tag.match(/\balt="([^"]*)"/)?.[1] }))
    .filter(({ src, alt }) => src?.startsWith(`${SITE}/`) && alt !== undefined);
  let result = text;
  for (const { tag, src, alt } of images) {
    if (!(await imageOnline(src))) {
      result = result.split(tag).join(alt);
    }
  }
  return result;
}

// Rebuilds a status comment with new content, keeping its marker, the quoted
// command and the footer. pending marks a status that waits for the deployment.
function statusBody(previous, content, pending) {
  const lines = String(previous).split('\n');
  const marker = lines[0];
  const quote = lines.find((line) => line.startsWith('> ')) || '';
  const footer = lines.filter((line) => line.startsWith('<sub>')).pop() || '';
  return [`${marker}${pending ? `\n${PENDING_MARKER}` : ''}`, quote, '', content, '', footer].join('\n');
}

// The /preview status comments of a pull request that still wait for a result:
// marked as pending, or older ones that show a waiting icon. statusId is always
// included if it is a status comment.
async function waitingStatusComments({ github, owner, repo, prNumber, statusId }) {
  const comments = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number: prNumber, per_page: 100 });
  const waiting = (body) => body.includes(PENDING_MARKER) || /\n(⏳|🔨|🚀|🔁|👀) /.test(body);
  return comments.filter(
    (c) => c.user?.type === 'Bot' && STATUS_MARKER.test(c.body || '') && (c.id === statusId || waiting(c.body)),
  );
}

// Writes content into the waiting status comments of a pull request. With a
// reaction (hooray or -1), the result is final: the comments are no longer
// pending and their /preview comments get the reaction. With pendingReaction
// (rocket, once publishing starts), the /preview comments get it and the
// status comments keep waiting.
async function updateStatusComments({ github, context, core, prNumber, statusId, content, reaction, pendingReaction }) {
  const { owner, repo } = context.repo;
  const targets = await waitingStatusComments({ github, owner, repo, prNumber, statusId });
  for (const status of targets) {
    const body = await withImageFallback(statusBody(status.body, content, !reaction));
    await github.rest.issues.updateComment({ owner, repo, comment_id: status.id, body });
    if (reaction || pendingReaction) {
      try {
        await github.rest.reactions.createForIssueComment({
          owner, repo, comment_id: Number(status.body.match(STATUS_MARKER)[1]), content: reaction || pendingReaction,
        });
      } catch (error) {
        core?.info(`Could not react to the /preview comment: ${error.message}`);
      }
    }
  }
  core?.info(`Updated ${targets.length} status comment(s).`);
  return targets.length;
}

module.exports = {
  MARKER, LABEL, render, update, currentState, syncLabel, numbers, readChangedPages, readPreviewInfo, parsePreviews, notifyReplaced, notifyEvicted,
  spaceTable, commentState, notifyNoSpace,
  PENDING_MARKER, renderProgress, statusBody, updateStatusComments, withImageFallback,
};
