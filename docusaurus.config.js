// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const lightCodeTheme = require('prism-react-renderer/themes/github');
const darkCodeTheme = require('prism-react-renderer/themes/vsDark');
const { generateKitNavItems } = require('./utils/generated/kitNavItems.js');

// The site is normally served from the root of https://eclipse-tractusx.github.io.
// Pull request previews are deployed into a subfolder of the same GitHub Pages
// site (for example /pr/1234/), so both values can be overridden via environment
// variables. Defaults keep the production configuration unchanged.
const siteUrl = process.env.SITE_URL || 'https://eclipse-tractusx.github.io';
// Docusaurus requires a baseUrl with leading and trailing slashes.
const rawBaseUrl = (process.env.BASE_URL || '/').replace(/^\/+|\/+$/g, '');
const baseUrl = rawBaseUrl ? `/${rawBaseUrl}/` : '/';
const previewPullRequest = (baseUrl.match(/^\/pr\/(\d+)\/$/) || [])[1];
const previewCommit = /^[0-9a-f]{40}$/.test(process.env.PREVIEW_COMMIT || '') ? process.env.PREVIEW_COMMIT : null;
const previewPullRequestUrl = `https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/pull/${previewPullRequest}`;

// Change this id to show the announcement bar again to everyone who closed it.
const announcementBarId = previewPullRequest ? `pr-preview-${previewPullRequest}` : 'announcementBar-v26.09';

// A pull request preview only contains the pages the pull request changes (see
// utils/prune-preview.js). GitHub Pages answers every other /pr/<number>/... path
// with the 404.html of the production site, which is built with baseUrl "/". A
// production page can therefore only be shown below /pr/ as that 404 page, so this
// script sends the visitor to the same page on the live website. It also catches
// links to previews that were removed.
const previewFallbackScript = String.raw`(function(){var m=location.pathname.match(/^\/pr\/\d+(\/.*)$/);if(m){location.replace(m[1]+location.search+location.hash);}})();`;

// Usage analytics, see src/clientModules/analytics.js. Umami is one of the analytics
// tools approved by the Eclipse Foundation. Nothing is collected before the visitor
// allowed cookies in the Eclipse Foundation cookie consent banner. The website id is
// public (it is part of every tracked page anyway). Analytics stay off in pull request
// previews, which are built with a different baseUrl. Set UMAMI_WEBSITE_ID to an
// empty string to build without analytics.
const umamiWebsiteId = process.env.UMAMI_WEBSITE_ID ?? 'f67aead1-a34a-4905-86bc-19632b489270';
const umamiScriptUrl = process.env.UMAMI_SCRIPT_URL || 'https://cloud.umami.is/script.js';

// Every frozen KIT release (docs-kits_versioned_docs/) is a full copy of all KITs, so
// each one makes the build slower and bigger. Pull request previews only build the KIT
// versions listed in DOCS_KITS_VERSIONS (comma separated, "current" is the unreleased
// "Next" version). "current" and the latest release are always built, so every KIT page
// keeps the same path as on the live website (/docs-kits/next/... and /docs-kits/...).
// Unset builds every version, as production does.
const docsKitsReleases = require('./docs-kits_versions.json');
const docsKitsOnlyIncludeVersions = (() => {
  const requested = (process.env.DOCS_KITS_VERSIONS || '')
    .split(',')
    .map((version) => version.trim())
    .filter(Boolean);
  if (requested.length === 0) {
    return undefined;
  }
  return [...new Set(['current', docsKitsReleases[0], ...requested])].filter(Boolean);
})();

// Eclipse Foundation cookie consent banner, mandatory before any analytics data is
// collected: https://webdev.eclipse.org/docs/solstice/?path=/docs/getting-started-embedding-analytics--docs
const eclipseCookieConsentBase = 'https://www.eclipse.org/eclipse.org-common/themes/solstice/public';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Eclipse Tractus-X',
  tagline: '',
  url: siteUrl,
  baseUrl,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  favicon: 'img/logo_tractus-x-min.ico',

  // Docusaurus hides the announcement bar before React loads if the visitor closed
  // any previous one, so a new id only appeared on their second visit. Clear the
  // "closed" flag first when the id changed, so the new bar is open until closed.
  headTags: [
    {
      tagName: 'script',
      attributes: {},
      innerHTML: `(function(){try{if(localStorage.getItem('docusaurus.announcement.id')!=='${announcementBarId}'){localStorage.setItem('docusaurus.announcement.dismiss','false');}}catch(e){}})();`,
    },
    ...(baseUrl === '/' ? [{ tagName: 'script', attributes: {}, innerHTML: previewFallbackScript }] : []),
  ],

  stylesheets: [`${eclipseCookieConsentBase}/stylesheets/vendor/cookieconsent/cookieconsent.min.css`],
  scripts: [{ src: `${eclipseCookieConsentBase}/javascript/vendor/cookieconsent/default.min.js`, defer: true }],
  clientModules: [
    require.resolve('./src/clientModules/cookieConsent.js'),
    require.resolve('./src/clientModules/analytics.js'),
  ],

  customFields: {
    analytics: {
      enabled: Boolean(umamiWebsiteId) && baseUrl === '/',
      umamiWebsiteId,
      umamiScriptUrl,
      // Umami only sends data from these hosts, so local builds are never tracked.
      domains: new URL(siteUrl).hostname,
    },
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
      onBrokenMarkdownImages: 'throw',
    },
  },

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'eclipse-tractusx', // Usually your GitHub org/user name.
  projectName: 'eclipse-tractusx.github.io', // Usually your repo name.

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  future: {
    // introduce breaking changes since 3.8 incrementally so that we need to fix them directly and don't
    // run again into "the big bang we can't upgrade" issue
    v4: {
      // see https://docusaurus.io/blog/releases/3.8#postbuild-change
      // required for expermiental_faster.ssgWorkerThreads
      removeLegacyPostBuildHeadAttribute: true,
      // see https://docusaurus.io/blog/releases/3.8#css-cascade-layers
      useCssCascadeLayers: true
    },
    faster: {
      lightningCssMinimizer: true,
      mdxCrossCompilerCache: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      swcHtmlMinimizer: true,
      swcJsLoader: true,
      swcJsMinimizer: true,
      ssgWorkerThreads: true,
    }
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: 'docs',
          path: 'docs',
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/tree/main/',
        },
        blog: {
          showReadingTime: true,
          blogSidebarTitle: 'Eclipse Tractus-X News',
          blogSidebarCount: 'ALL',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/tree/main/',
          onUntruncatedBlogPosts: 'ignore',
          authorsMapPath: '../blog-meeting-minutes/authors.yaml', // relative path. File used is therefore /blog-meeting-minutes/authors.yaml
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  plugins: [
    ['docusaurus-plugin-sass', {}],
    [
      function disableExpensiveBundlerOptimizationPlugin() {
        return {
          name: 'disable-expensive-bundler-optimizations',
          configureWebpack(config, isServer) {
            return {
              optimization: {
                // See https://github.com/facebook/docusaurus/discussions/11199
                concatenateModules: false,
              },
            };
          },
        };
      },
      {},
    ],
    // -- KIT logos and gallery images as files instead of inline React components --
    // data/kitsData.js and utils/kitsGallery.js import about 60 draw.io SVGs (with
    // embedded fonts) from static/img/kits/. SVGR would turn each one into a React
    // component, and Docusaurus only shares a module between pages through one common
    // chunk when more than half of all pages use it (its other split chunk groups are
    // off). These two modules stay below that limit, so every page chunk that needs
    // them carried its own copy of all the drawings, and pre-rendered HTML pages
    // inlined them again. Loading the SVGs from these two files as URLs serves each
    // drawing once as a file; the components render them with <img src>.
    // The import lines in the data files stay as they are (utils/prerenderKitLogos.js
    // reads them to find each logo).
    function kitSvgAsUrlPlugin() {
      const kitSvgIssuers = /[\\/](?:data[\\/]kitsData|utils[\\/]kitsGallery)\.js$/;
      return {
        name: 'kit-svg-as-url',
        configureWebpack(config) {
          // The SVGR plugin (preset-classic, set up before this plugin) wraps the
          // Docusaurus SVG rule in a "oneOf": SVGR for JS/MDX issuers, otherwise
          // the url loader (last entry). Put a url loader entry for the two data
          // files in front of SVGR.
          const svgRule = config.module.rules.find(
            (rule) => rule && Array.isArray(rule.oneOf) && String(rule.test) === String(/\.svg$/i),
          );
          if (!svgRule) {
            throw new Error('kit-svg-as-url: the SVGR rule for .svg files was not found.');
          }
          const urlLoaderRule = svgRule.oneOf[svgRule.oneOf.length - 1];
          svgRule.oneOf.unshift({ issuer: kitSvgIssuers, use: urlLoaderRule.use });
          return {};
        },
      };
    },
    // -- AI agent profiles: one page per agent in data/aiAgents.js at /ai/agents/<id>,
    //    all rendered by the same component --
    function aiAgentProfilesPlugin(context) {
      return {
        name: 'ai-agent-profiles',
        async contentLoaded({ actions }) {
          const { agents, agentTeams, mcpServers, hasMcpServerDetails } = require('./data/aiAgents');
          agents.forEach((agent) => {
            actions.addRoute({
              path: `${context.baseUrl}ai/agents/${agent.id}`,
              component: '@site/src/components/2.0/AgentProfile',
              exact: true,
              props: { agentId: agent.id },
            });
          });
          // One team profile page per team, e.g. /ai/agents/testlab.
          agentTeams.forEach((team) => {
            actions.addRoute({
              path: `${context.baseUrl}ai/agents/${team.id}`,
              component: '@site/src/components/2.0/AgentTeamProfile',
              exact: true,
              props: { teamId: team.id },
            });
          });
          // One detail page per available MCP server with details, e.g. /ai/mcp-servers/industry-core-hub-mcp-addon.
          mcpServers.filter(hasMcpServerDetails).forEach((server) => {
            actions.addRoute({
              path: `${context.baseUrl}ai/mcp-servers/${server.id}`,
              component: '@site/src/components/2.0/McpServerProfile',
              exact: true,
              props: { serverId: server.id },
            });
          });
        },
      };
    },
    // ------------DOCUSAURUS MULTI-INSTANCE PLUGIN--------------
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'docs-kits',
        path: 'docs-kits',
        routeBasePath: 'docs-kits',
        sidebarPath: require.resolve('./sidebarsDocsKits.js'),
        exclude: ['**/kit-template/**'],
        ...(docsKitsOnlyIncludeVersions && { onlyIncludeVersions: docsKitsOnlyIncludeVersions }),
      },
    ],
    // -- documentation-kits --
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'docs-documentation',
        path: 'documentation',
        routeBasePath: 'documentation',
        editUrl: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/documentation',
        sidebarPath: './sidebarsDocumentation.js',
      },
    ],
    // -- Community --
    [
      '@docusaurus/plugin-content-blog',
      {
        id: 'blog-meeting-minutes',
        path: 'blog-meeting-minutes',
        blogTitle: 'Open meeting minutes',
        blogDescription: 'This blog hosts meeting minutes that summarize our open meetings',
        blogSidebarTitle: "Recent meetings",
        routeBasePath: 'community/meeting-minutes',
        showReadingTime: false,
        authorsMapPath: 'authors.yaml', // relative path. File used is therefore /blog-meeting-minutes/authors.yaml
        blogSidebarCount: 'ALL',
        onUntruncatedBlogPosts: 'ignore',
      },
    ],
    // -- Changelog --
    [
      '@docusaurus/plugin-content-blog',
      {
        id: 'blog-changelog',
        path: 'blog-changelog',
        routeBasePath: 'blog-changelog',
        blogTitle: 'Release Changelog',
        blogDescription: 'This blog hosts Tractus-X release changelogs.',
        blogSidebarCount: 'ALL',
        blogSidebarTitle: 'Release Changelogs',
        onUntruncatedBlogPosts: 'ignore',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'docs-community',
        path: 'community',
        routeBasePath: 'community',
        editUrl: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/community',
        sidebarPath: './sidebarsCommunity.js',
      },
    ],
    [
      // HINT: won't redirect in local dev mode (npm start). See: https://docusaurus.io/docs/2.x/api/plugins/@docusaurus/plugin-client-redirects
      // to test, use npm run build && npm run serve
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            to: '/blog-changelog',
            from: '/CHANGELOG',
          },
          {
            to: '/community/intro',
            from: '/community',
          },
          // Redirect from multiple old paths to the new path
          {
            to: '/docs/release/',
            from: ['/docs/release/trg-2/trg-2-2', '/docs/release/trg-3/trg-3-1'],
          },
          {
            to: '/docs/getting-started',
            from: '/docs/oss/getting-started',
          },
          {
            to: '/docs/release/trg-1/trg-1-01',
            from: '/docs/release/trg-1/trg-1-1',
          },
          {
            to: '/docs/release/trg-1/trg-1-02',
            from: '/docs/release/trg-1/trg-1-2',
          },
          {
            to: '/docs/release/trg-1/trg-1-03',
            from: '/docs/release/trg-1/trg-1-3',
          },
          {
            to: '/docs/release/trg-1/trg-1-04',
            from: '/docs/release/trg-1/trg-1-4',
          },
          {
            to: '/docs/release/trg-2/trg-2-01',
            from: '/docs/release/trg-2/trg-2-1',
          },
          {
            to: '/docs/release/trg-2/trg-2-03',
            from: '/docs/release/trg-2/trg-2-3',
          },
          {
            to: '/docs/release/trg-2/trg-2-04',
            from: '/docs/release/trg-2/trg-2-4',
          },
          {
            to: '/docs/release/trg-2/trg-2-05',
            from: '/docs/release/trg-2/trg-2-5',
          },
          {
            to: '/docs/release/trg-3/trg-3-02',
            from: '/docs/release/trg-3/trg-3-2',
          },
          {
            to: '/docs/release/trg-6/trg-6-01',
            from: '/docs/release/trg-6/trg-6-1',
          },
        ],
      },
    ],
  ],

  themes: ["@docusaurus/theme-mermaid"],

  themeConfig:
  /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
        respectPrefersColorScheme: false,
      },
      algolia: {
        apiKey: 'a97c5de3a563a32884153d3a84568be1',
        indexName: 'eclipse-tractusxio',
        appId: '5EEK7E23IM',
      },
      announcementBar: {
        id: announcementBarId,
        content: previewPullRequest
          ? `🔍 Preview of <a href="${previewPullRequestUrl}">pull request #${previewPullRequest}</a>${previewCommit ? ` at commit <a href="${previewPullRequestUrl}/commits/${previewCommit}"><code>${previewCommit.slice(0, 7)}</code></a>` : ''}. It only contains the pages the pull request changes, all other pages open on the <a href="https://eclipse-tractusx.github.io/">live website</a>.`
          : `🎉️ Get to know us on our new <b><a href="/AboutUs">About Us</a></b> page (<a href="/blog/new-about-us-page">read more</a>) · New <b><a href="/">Homepage</a></b> information 🥳️`,
      },
      navbar: {
        title: 'Eclipse Tractus-X',
        logo: {
          alt: 'Eclipse Tractus-X logo',
          src: 'img/tx-logos/logo_tractus-x.svg',
        },
        items: [
          {to: 'blog', label: 'News', position: 'left'},
          {
            type: 'dropdown',
            to: '/AboutUs',
            position: 'left',
            label: 'About Us',
            items: [
              {
                to: '/AboutUs',
                label: 'About Eclipse Tractus-X',
                // Exact match only, so it is not highlighted on /AboutUs/faq too
                activeBaseRegex: '^/AboutUs/?$',
              },
              {
                to: '/accelerator',
                label: 'Tractus-X Accelerator',
              },
              {
                to: '/AboutUs/faq',
                label: 'FAQ',
              },
            ],
          },
          {
            type: 'dropdown',
            label: 'KITs',
            position: 'left',
            to: '/Kits',
            items: [
              {
                to: 'Kits',
                label: 'KITs HOMEPAGE',
                className: 'kit-category-header kit-home-icon'
              },
              {
                to: '/documentation/kit-getting-started',
                label: 'KIT Getting Started',
                className: 'kit-nav-item'
              },
              {
                to: '/documentation/kit-lifecycle',
                label: 'KIT Lifecycle',
                className: 'kit-nav-item'
              },
              {
                to: '/documentation/kit-framework',
                label: 'KIT Framework',
                className: 'kit-nav-item'
              },
              {
                to: '/documentation/kit-statistics',
                label: 'KIT Statistics',
                className: 'kit-nav-item'
              },
              {
                to: '/documentation/kit-master-data-overview',
                label: 'KIT Master Data',
                className: 'kit-nav-item'
              },
              {
                to: '/documentation/kit-3d-logo-library',
                label: 'KIT Assets',
                className: 'kit-nav-item'
              },
              // Dynamically generated from kitsData
              ...generateKitNavItems(),
            ],
          },
          {
            type: 'dropdown',
            label: 'Software',
            position: 'left',
            to: '/Products',
            items: [
              { to: '/Products', label: 'All software' },
              { to: '/Products/use-cases', label: 'Use Cases' },
              { to: '/Products/dataspace-foundation', label: 'Dataspace Foundation' },
              { to: '/Products/industry-core', label: 'Industry Core Foundation' },
              { to: '/Products/qa-testing', label: 'QA / Testing & Tools' },
            ],
          },
          {
            type: 'dropdown',
            label: 'AI',
            position: 'left',
            to: '/ai',
            items: [
              {
                to: '/ai',
                label: 'Overview',
              },
              {
                to: '/ai/agents',
                label: 'Agents',
              },
              {
                to: '/ai/mcp-servers',
                label: 'MCP Servers',
              },
              {
                to: '/ai/related-projects',
                label: 'Related Projects',
              },
              {
                to: '/ai/dataspace-4-ai',
                label: 'Dataspace 4 AI',
              },
            ],
          },
          // Developer Hub, with Tutorials and the most used developer pages under it
          // (same look as the KITs menu), so the top bar stays short.
          {
            type: 'dropdown',
            label: 'Developer Hub',
            position: 'left',
            to: '/docs/developer',
            items: [
              {
                to: '/docs/developer',
                label: 'DEVELOPER HUB',
                className: 'kit-category-header kit-home-icon',
              },
              {
                to: '/docs/getting-started',
                label: 'Getting Started',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/tutorials',
                label: 'Tutorials',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/release',
                label: 'Release Guidelines (TRGs)',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/oss/how-to-contribute',
                label: 'How to Contribute',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/category/open-source-development',
                label: 'Open Source Development',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/github-checks',
                label: 'Central GitHub Checks',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/dev_faq',
                label: 'Developer Questions',
                className: 'kit-nav-item',
              },
              {
                to: '/docs/dev_links',
                label: 'Useful Links',
                className: 'kit-nav-item',
              },
            ],
          },
          {
            to: '/community/open-meetings',
            label: 'Community',
            position: 'left',
          },
          {
            to: '/CommunityBases',
            label: 'Bases',
            position: 'left',
          },
          {
            to: '/blog-changelog',
            label: 'Changelog',
            position: 'left',
          },
          {
            type: 'docsVersionDropdown',
            docsPluginId: 'docs-kits',
            position: 'right',
            dropdownItemsAfter: [
              {
                type: 'html',
                className: 'dropdown-archived-versions',
                value: '<b>Archived - zip (900 MB)</b>',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/25.12.zip',
                label: '25.12',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/25.09.zip',
                label: '25.09',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/25.06.zip',
                label: '25.06',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/25.03.zip',
                label: '25.03',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/24.12.zip',
                label: '24.12',
              },
              {
                href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/archive/refs/tags/24.08.zip',
                label: '24.08',
              },
            ],
          },
          {
            to: '/community/open-meetings',
            position: 'right',
            'aria-label': 'Open meetings',
            className: 'navbar-icon-link header-open-meetings',
          },
          {
            href: 'https://github.com/eclipse-tractusx/eclipse-tractusx.github.io',
            position: 'right',
            'aria-label': 'GitHub',
            className: 'navbar-icon-link header-github-link',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Eclipse Foundation',
            items: [
              {
                label: "About",
                href: "https://www.eclipse.org",
              },
              {
                label: "Privacy Policy",
                href: "https://www.eclipse.org/legal/privacy/",
              },
              {
                // Reopens the Eclipse Foundation cookie banner. Its script finds the class
                // toolbar-manage-cookies, opens the banner on click and hides its own floating
                // "Cookie settings" tab, which covered page content on phones.
                html: '<button type="button" class="footer__link-item toolbar-manage-cookies">Cookie settings</button>',
              },
              {
                label: "Terms of Use",
                href: "https://www.eclipse.org/legal/terms-of-use/",
              },
              {
                label: "Compliance",
                href: "https://www.eclipse.org/legal/compliance/",
              },
              {
                label: "Legal Resources",
                href: "https://www.eclipse.org/legal/",
              },
              {
                label: "Contact",
                href: "https://www.eclipse.org/org/foundation/contact/",
              },
            ],
          },
          {
            title: 'Eclipse Tractus-X',
            items: [
              {
                label: "Eclipse Project",
                href: "https://projects.eclipse.org/projects/automotive.tractusx",
              },
              {
                label: "GitHub Organization",
                href: "https://github.com/eclipse-tractusx",
              },
              {
                label: "Mailing List",
                href: "https://accounts.eclipse.org/mailing-list/tractusx-dev",
              },
              {
                label: "Report a Bug",
                href: "https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/issues",
              },
              {
                label: "Eclipse Dataspace Working Group",
                href: "https://dataspace.eclipse.org",
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: "Code of Conduct",
                href: "https://www.eclipse.org/org/documents/Community_Code_of_Conduct.php",
              },
              {
                label: "Report a Vulnerability",
                href: "https://github.com/eclipse-tractusx/sig-security/issues/new/choose",
              },
              {
                label: "How to Contribute",
                href: "https://www.eclipse.org/contribute/",
              },
              {
                label: "Mailing Lists",
                href: "https://accounts.eclipse.org/mailing-list",
              },
              {
                label: "Matrix Chat",
                href: "https://chat.eclipse.org/#/home/",
              },
            ],
          },
          {
            title: 'Collaboration',
            items: [
              {
                label: "Catena-X Automotive Network e.V.",
                href: "https://catena-x.net/",
              },
              {
                label: "Factory-X",
                href: "https://factory-x.org",
              },
              {
                label: "Manufacturing-X",
                href: "https://www.plattform-i40.de/IP/Navigation/EN/Manufacturing-X/Manufacturing-X.html",
              },
              {
                label: "Construct-X",
                href: "https://construct-x.org",
              },
              {
                label: "Semiconductor-X",
                href: "https://semiconductor-x.com/",
              },
            ],
          }
        ],
        copyright: `
          <div style="display:flex;align-items:stretch;justify-content:center;gap:48px;flex-wrap:wrap;margin-bottom:24px;">
            <a href="https://www.eclipse.org" target="_blank" rel="noopener noreferrer" style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-decoration:none;">
              <span style="color:#fff;font-size:0.75rem;margin-bottom:8px;text-align:center;">A project under the governance of the: </span>
              <img alt="Eclipse Foundation" src="/img/EF_registered_wht_svg.svg" style="height:200px;"/>
            </a>
            <div class="footer-logo-divider"></div>
            <a href="https://dataspace.eclipse.org" target="_blank" rel="noopener noreferrer" style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-decoration:none;">
              <span style="color:#fff;font-size:0.75rem;margin-bottom:8px;text-align:center;">Built in collaboration with:</span>
              <div style="display:flex;align-items:center;justify-content:center;flex:1;">
                <img alt="Eclipse Dataspace Working Group" src="/img/edwg-logo-white.svg" style="height:200px;max-width:300px;"/>
              </div>
            </a>
          </div>
          <div>Copyright © Eclipse Foundation AISBL. All Rights Reserved. Built with Docusaurus.</div>
        `,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),
};

module.exports = config;
