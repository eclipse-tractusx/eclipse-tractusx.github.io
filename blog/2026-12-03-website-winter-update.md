---
title: What's New on the Website — Community Bases, Software Pages, AI and FAQ
description: The Eclipse Tractus-X website grew a lot this autumn. Discover our community bases around the world, the redesigned Software pages, the new AI section with agents and MCP servers, the FAQ, and what changed for contributors.
slug: website-winter-update-2026
date: 2026-12-03T10:00
hide_table_of_contents: false
authors:
  - matbmoser
tags: [community, tractus-x, website, open-source, ai]
---

Hi Everyone 👋,

Since we launched the [About Us page](/blog/new-about-us-page) in September, a lot has happened on the website. Release 26.12 is out, the year is coming to an end, and it is a good moment to show you everything that is new. 🎄

In short: you can now see **where our community is based**, browse **all Eclipse Tractus-X software** in a new way, meet our **AI agents and MCP servers**, and find quick answers in the new **FAQ**. The banner at the top of every page takes you straight there.

![The announcement bar at the top of the website linking to Community Bases, Software, AI and FAQ](@site/static/img/website-update-2026-12/home-banner.jpg)

<!-- truncate -->

## 🌍 Community Bases — Eclipse Tractus-X Around the World

Eclipse Tractus-X is built far beyond Germany. The new **[Community Bases](/CommunityBases)** page and the world map on the [home page](/) show the countries where our community is present: contributors, committers, adopters and partner organizations that build, run and promote Eclipse Tractus-X locally. The bigger the claim on the map, the bigger the community there.

![The community bases world map on the home page](@site/static/img/website-update-2026-12/home-community-map.jpg)

- Hover a marker to highlight the country and see who is active there.
- Filter the bases by region and open a card to see its partner organizations.
- Every base has its own link, for example [/CommunityBases#spain](/CommunityBases#spain).

Today the map spans 11 countries in Europe, the Americas and Asia: Germany, Spain, Portugal, Italy, Romania, the United Kingdom, the United States, India, Bangladesh, Japan and China. **Germany** and **Spain** are our first established bases, and the others are on their way.

![The Community Bases page with the world map and its statistics](@site/static/img/website-update-2026-12/community-bases-page.jpg)

![Community base cards for Europe with their partner organizations](@site/static/img/website-update-2026-12/community-bases-cards.jpg)

Of course the map works on your phone as well:

<p align="center">
  <img src="/img/website-update-2026-12/community-bases-mobile.jpg" alt="The Community Bases page on a mobile phone" width="320" />
</p>

**Is your organization building with Eclipse Tractus-X in your country?** Put it on the map: add it to `data/communityBases.js` with a pull request, or tell us in one of our [open meetings](/community/open-meetings).

## 🧩 New Software Pages

The **[Software](/Products)** section was completely redesigned. It explains how everything fits together, from **KITs** to **use case apps**, **core technology** and **tools, testing & AI**, with the community in the middle.

![The new Software overview: Eclipse Tractus-X is the open industrial data space stack](@site/static/img/website-update-2026-12/software-overview.jpg)

- **Four categories**: [Use Cases](/Products/use-cases), [Dataspace Foundation](/Products/dataspace-foundation), [Industry Core Foundation](/Products/industry-core) and [QA / Testing & Tools](/Products/qa-testing).
- **Pick your profile** (student, research institute, dataspace user, service provider or dataspace initiative) and the products that matter most to you are highlighted.

![How it all comes together: KITs, use case apps, tools, testing and AI around the community](@site/static/img/website-update-2026-12/software-cycle.jpg)

- **Maturity and activity side by side**: maturity (incubating, mature, productive) shows how far a product has come; activity (active, stale, deprecated) is calculated from GitHub, never by hand.
- **One page per product** with its repository tree, the people behind it, live statistics, releases and downloads (Helm charts and container images), screenshots and its office hour.
- **Transparent deprecations**: products and repositories proposed for deprecation under TRG 7.09 are clearly marked, with the reason and an alternative where there is one.

![The Industry Core Hub product page with maturity, activity, repositories and its office hour](@site/static/img/website-update-2026-12/software-product-detail.jpg)

Statistics are updated every day, so the pages always show how the project is doing right now.

## 🤖 AI at Eclipse Tractus-X

There is a new **[AI](/ai)** entry in the navigation. Our repositories now come with their own open-source AI agents: experts that live next to the code and work in Claude Code or GitHub Copilot.

![The AI overview page: open-source AI agents that know the dataspace](@site/static/img/website-update-2026-12/ai-overview.jpg)

- **[Agents](/ai/agents)**: meet the crew, including the KIT Master Builder, Connector Sensei, Identity Keeper, Umbrella Guardian, Dataspace Captain and the Testlab AI team. Each one answers from the code, KITs and Tractus-X Release Guidelines (TRGs), and is open about being AI.

  ![Agent cards for the KIT Master Builder, Connector Sensei and Identity Keeper](@site/static/img/website-update-2026-12/ai-agents.jpg)

- **[MCP Servers](/ai/mcp-servers)**: the Model Context Protocol servers of Eclipse Tractus-X products, such as the Tractus-X EDC, the Industry Core Hub and the Dataspace Management Stack, and how to connect one yourself.

  ![The MCP Servers page explaining what MCP is](@site/static/img/website-update-2026-12/ai-mcp-servers.jpg)

- **[Dataspace 4 AI](/ai/dataspace-4-ai)**: why dataspaces are the enabler for the next wave of AI. Most valuable data sits inside companies, and they will only share it if they keep control.
- **[Related Projects](/ai/related-projects)**: a home for IPCEI AI projects and other AI initiatives in Eclipse Tractus-X. Want your project listed? Reach out on the mailing list or in our office hour, or open a pull request.

## ❓ FAQ

The About Us menu now has a **[FAQ](/AboutUs/faq)** with answers to more than 30 questions we hear most often, grouped into *About the project*, *Technology & KITs*, *Community & contributing* and *Security*. Search it, share a link to a single question (for example [/AboutUs/faq#what-is-a-kit](/AboutUs/faq#what-is-a-kit)), and follow the links to the full explanation.

![The FAQ page with search and topics](@site/static/img/website-update-2026-12/faq.jpg)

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
