---
title: What's New on the Website — Community Bases, Software, AI, Accelerator and FAQ
description: The Eclipse Tractus-X website grew a lot this autumn. Discover our community bases, redesigned Software pages, AI section, Accelerator page, FAQ, and what changed for contributors.
slug: website-winter-update-2026
date: 2026-12-03T10:00
hide_table_of_contents: false
authors:
  - matbmoser
tags: [community, tractus-x, website, open-source, ai]
---

import ThemedImage from '@theme/ThemedImage';
import useBaseUrl from '@docusaurus/useBaseUrl';

Hi Everyone 👋,

Since we launched the [About Us page](/blog/new-about-us-page) in September, a lot has happened on the website. Release 26.12 is out, the year is coming to an end, and it is a good moment to show you everything that is new. 🎄

In short: you can now see **where our community is based**, browse **all Eclipse Tractus-X software** in a new way, meet our **AI agents and MCP servers**, and find quick answers in the new **FAQ**. The banner at the top of every page takes you straight there. You can also discover the **Tractus-X Accelerator** on its new page.

<ThemedImage
  alt="The announcement bar at the top of the website linking to Community Bases, Software, AI and FAQ"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/home-banner.jpg'), dark: useBaseUrl('/img/website-update-2026-12/home-banner-dark.jpg') }}
/>

<!-- truncate -->

## 🌍 Community Bases — Eclipse Tractus-X Around the World

Eclipse Tractus-X is built far beyond Germany. The new **[Community Bases](/CommunityBases)** page and the world map on the [home page](/) show the countries where our community is present: contributors, committers, adopters and partner organizations that build, run and promote Eclipse Tractus-X locally. The bigger the claim on the map, the bigger the community there.

![The community bases world map on the home page](@site/static/img/website-update-2026-12/home-community-map.jpg)

- Hover a marker to highlight the country and see who is active there.
- Filter the bases by region and open a card to see its partner organizations.
- Every base has its own link, for example [/CommunityBases#spain](/CommunityBases#spain).

Today the map spans 11 countries in Europe, the Americas and Asia: Germany, Spain, Portugal, Italy, Romania, the United Kingdom, the United States, India, Bangladesh, Japan and China. **Germany** and **Spain** are our first established bases, and the others are on their way.

<ThemedImage
  alt="The Community Bases page with the world map and its statistics"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/community-bases-page.jpg'), dark: useBaseUrl('/img/website-update-2026-12/community-bases-page-dark.jpg') }}
/>

<ThemedImage
  alt="Community base cards for Europe with their partner organizations"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/community-bases-cards.jpg'), dark: useBaseUrl('/img/website-update-2026-12/community-bases-cards-dark.jpg') }}
/>

Of course the map works on your phone as well:

<p align="center">
  <ThemedImage
    alt="The Community Bases page on a mobile phone"
    sources={{ light: useBaseUrl('/img/website-update-2026-12/community-bases-mobile.jpg'), dark: useBaseUrl('/img/website-update-2026-12/community-bases-mobile-dark.jpg') }}
    width="320"
  />
</p>

**Is your organization building with Eclipse Tractus-X in your country?** Put it on the map: add it to `data/communityBases.js` with a pull request, or tell us in one of our [open meetings](/community/open-meetings).

## 🧩 New Software Pages

The **[Software](/Products)** section was completely redesigned. It explains how everything fits together, from **KITs** to **use case apps**, **core technology** and **tools, testing & AI**, with the community in the middle.

<ThemedImage
  alt="The new Software overview: Eclipse Tractus-X is the open industrial data space stack"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/software-overview.jpg'), dark: useBaseUrl('/img/website-update-2026-12/software-overview-dark.jpg') }}
/>

- **Four categories**: [Use Cases](/Products/use-cases), [Dataspace Foundation](/Products/dataspace-foundation), [Industry Core Foundation](/Products/industry-core) and [QA / Testing & Tools](/Products/qa-testing).
- **Pick your profile** (student, research institute, dataspace user, service provider or dataspace initiative) and the products that matter most to you are highlighted.

<ThemedImage
  alt="How it all comes together: KITs, use case apps, tools, testing and AI around the community"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/software-cycle.jpg'), dark: useBaseUrl('/img/website-update-2026-12/software-cycle-dark.jpg') }}
/>

- **Maturity and activity side by side**: maturity (incubating, mature, productive) shows how far a product has come; activity (active, stale, deprecated) is calculated from GitHub, never by hand.
- **One page per product** with its repository tree, the people behind it, live statistics, releases and downloads (Helm charts and container images), screenshots and its office hour.
- **Transparent deprecations**: 18 repositories were deprecated and archived under [TRG 7.09](/docs/release/trg-7/trg-7-09). The Software view hides deprecated products by default; choose **Show deprecated** to see them, with the reason and an alternative where there is one. The [deprecation list](https://github.com/eclipse-tractusx/sig-infra/issues/611) has the repository details.

<ThemedImage
  alt="The Industry Core Hub product page with maturity, activity, repositories and its office hour"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/software-product-detail.jpg'), dark: useBaseUrl('/img/website-update-2026-12/software-product-detail-dark.jpg') }}
/>

Statistics are updated every day, so the pages always show how the project is doing right now.

## 🤖 AI at Eclipse Tractus-X

There is a new **[AI](/ai)** entry in the navigation. Our repositories now come with their own open-source AI agents: experts that live next to the code and work in Claude Code or GitHub Copilot.

<ThemedImage
  alt="The AI overview page: open-source AI agents that know the dataspace"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/ai-overview.jpg'), dark: useBaseUrl('/img/website-update-2026-12/ai-overview-dark.jpg') }}
/>

- **[Agents](/ai/agents)**: meet the crew, including the KIT Master Builder, Connector Sensei, Identity Keeper, Umbrella Guardian, Dataspace Captain and the Testlab AI team. Each one answers from the code, KITs and Tractus-X Release Guidelines (TRGs), and is open about being AI.

  <ThemedImage
    alt="Agent cards for the KIT Master Builder, Connector Sensei and Identity Keeper"
    sources={{ light: useBaseUrl('/img/website-update-2026-12/ai-agents.jpg'), dark: useBaseUrl('/img/website-update-2026-12/ai-agents-dark.jpg') }}
  />

- **[MCP Servers](/ai/mcp-servers)**: the Model Context Protocol servers of Eclipse Tractus-X products, such as the Tractus-X EDC, the Industry Core Hub and the Dataspace Management Stack, and how to connect one yourself.

  <ThemedImage
    alt="The MCP Servers page explaining what MCP is"
    sources={{ light: useBaseUrl('/img/website-update-2026-12/ai-mcp-servers.jpg'), dark: useBaseUrl('/img/website-update-2026-12/ai-mcp-servers-dark.jpg') }}
  />

- **[Dataspace 4 AI](/ai/dataspace-4-ai)**: why dataspaces are the enabler for the next wave of AI. Most valuable data sits inside companies, and they will only share it if they keep control.
- **[Related Projects](/ai/related-projects)**: a home for IPCEI AI projects and other AI initiatives in Eclipse Tractus-X. Want your project listed? Reach out on the mailing list or in our office hour, or open a pull request.

## 🚀 Tractus-X Accelerator

The new **[Tractus-X Accelerator page](/accelerator)** introduces the program supporting the Eclipse Tractus-X community. Discover its goals, from better documentation and processes to a stronger worldwide community, and its events, including hackathons, thinkathons and Community Days.

## ❓ FAQ

The About Us menu now has a **[FAQ](/AboutUs/faq)** with answers to more than 30 questions we hear most often, grouped into *About the project*, *Technology & KITs*, *Community & contributing* and *Security*. Search it, share a link to a single question (for example [/AboutUs/faq#what-is-a-kit](/AboutUs/faq#what-is-a-kit)), and follow the links to the full explanation.

<ThemedImage
  alt="The FAQ page with search and topics"
  sources={{ light: useBaseUrl('/img/website-update-2026-12/faq.jpg'), dark: useBaseUrl('/img/website-update-2026-12/faq-dark.jpg') }}
/>

## 📅 Meeting Schedule Changes

We are planning to move two community meetings from weekly to a monthly cadence:

- **Umbrella Helm Chart Sync**: every four weeks, starting 11 January 2027, instead of every week. See the [schedule change](https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/pull/1683).
- **KITs Community Office Hour**: the first Thursday of each month, starting 7 January 2027, instead of every week. See the [schedule change](https://github.com/eclipse-tractusx/eclipse-tractusx.github.io/pull/1649).

Both schedule changes are still being prepared, including updates to the meeting invitations. Check the [open meetings page](/community/open-meetings) for the latest schedule.

## 📦 Release 26.12

Release 26.12 is out! Read the highlights and all changes in the **[26.12 changelog](/blog-changelog/release-26-12)**. A big thank you to everyone who contributed. 💙

## 🛠️ Behind the Scenes

A few changes you may not see at first, but that make the website better:

- **Privacy-friendly analytics**: we now count page visits with Umami, only after you agree in the Eclipse Foundation cookie banner. No search terms and no IP addresses are tracked. You can change your choice any time with *Cookie settings* in the footer.
- **Pull request previews on demand**: committers can publish a preview of any pull request with a `/preview` comment. Previews now only contain the pages a change touches, so more of them fit on GitHub Pages at the same time.
- **Smaller fixes**: a clearer navigation, better mobile layouts, consistent corners and an updated organization carousel.

## 👉 Take a Look

Explore the new pages and tell us what you think. Is something missing, or do you have an idea to make the website better? Open an issue or a pull request in our [website repository](https://github.com/eclipse-tractusx/eclipse-tractusx.github.io). Like everything we do, the website is open source too.

See you in the community, and happy holidays! 🎉
