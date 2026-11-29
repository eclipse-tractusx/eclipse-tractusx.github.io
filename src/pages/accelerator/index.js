/*********************************************************************************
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

// Dedicated page of the Tractus-X Accelerator, in the look of the About Us page.
//
// Section order: hero, sticky in-page navigation, purpose, what we offer, who it is for, how to join, events,
// partners and funding, stay in touch. Program facts come from
// data/tractusxAccelerator.js; please keep new copy to facts the Accelerator owners
// have confirmed.

import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import ThemedImage from '@theme/ThemedImage';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PodcastsOutlinedIcon from '@mui/icons-material/PodcastsOutlined';
import RecordVoiceOverOutlinedIcon from '@mui/icons-material/RecordVoiceOverOutlined';
import VideoLibraryOutlinedIcon from '@mui/icons-material/VideoLibraryOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import { tractusxOrganizations } from '@site/data/tractusxOrganizations';
import { faqCategories } from '@site/data/tractusxFaq';
import FaqAccordion from '@site/src/components/FaqAccordion';
import {
  acceleratorEventFormats,
  acceleratorFocusAreas,
  acceleratorLogos,
  acceleratorPartnerIds,
  acceleratorPeriod,
} from '@site/data/tractusxAccelerator';
import FundingBadge from '@site/src/components/FundingBadge';
import heroStyles from '@site/src/components/AboutUsHeader/styles.module.css';
import styles from './styles.module.scss';

// Icons for the `icon` keys of acceleratorEventFormats.
const formatIcons = {
  build: BuildOutlinedIcon,
  think: LightbulbOutlinedIcon,
  meet: Diversity3OutlinedIcon,
};

// The open meetings page lists the Community Office Hour and the community events.
const OFFICE_HOUR = '/community/open-meetings';
const MAILING_LIST = 'https://accounts.eclipse.org/mailing-list/tractusx-dev';
const MATRIX = 'https://matrix.to/#/#tractusx-dev:matrix.eclipse.org';

// Key facts under the introduction. `count` values count up when they scroll into view.
const facts = [
  { value: acceleratorPeriod.replace(' - ', '–'), label: 'Program period', timeline: true },
  { count: acceleratorFocusAreas.length, label: 'Goals for the community' },
  { count: acceleratorEventFormats.length, label: 'Event formats' },
  { count: 7.5, decimals: 1, prefix: '€', suffix: 'M', label: 'Public funding (BMWE)' },
];

// Planned media formats, shown as "coming soon".
const comingSoon = [
  {
    icon: PodcastsOutlinedIcon,
    kind: 'audio',
    title: 'Video podcast',
    text: 'Regular episodes with people from the community about dataspaces, open source and the work behind Tractus-X.',
  },
  {
    icon: RecordVoiceOverOutlinedIcon,
    kind: 'video',
    title: 'Interviews',
    text: 'Developers, committers and companies on how they work with Eclipse Tractus-X and what they build with it.',
  },
  {
    icon: VideoLibraryOutlinedIcon,
    kind: 'video',
    title: 'Event recaps',
    text: 'Highlights from the hackathons, thinkathons and Community Days, for everyone who could not be there.',
  },
];

/** Line illustration for an event format: a code window, an idea network or people meeting. */
function FormatGraphic({ icon }) {
  if (icon === 'build') {
    return (
      <svg className={styles.formatGraphic} viewBox="0 0 120 84" aria-hidden="true">
        <rect x="4" y="4" width="112" height="76" rx="8" />
        <line x1="4" y1="18" x2="116" y2="18" />
        <circle className={styles.graphicDot} cx="12" cy="11" r="2" />
        <circle className={styles.graphicDot} cx="19" cy="11" r="2" />
        <circle className={styles.graphicDot} cx="26" cy="11" r="2" />
        <path d="M22 34 l-8 8 8 8 M42 34 l8 8 -8 8 M35 31 l-6 22" />
        <line className={styles.codeLine} x1="60" y1="34" x2="102" y2="34" />
        <line className={styles.codeLine} x1="60" y1="43" x2="92" y2="43" />
        <line className={styles.codeLine} x1="60" y1="52" x2="106" y2="52" />
        <line className={styles.codeLine} x1="14" y1="66" x2="66" y2="66" />
        <rect className={styles.cursor} x="70" y="61" width="5" height="10" rx="1" />
      </svg>
    );
  }
  if (icon === 'think') {
    const center = [60, 42];
    const nodes = [[16, 14], [60, 6], [104, 16], [110, 60], [70, 78], [18, 70]];
    return (
      <svg className={styles.formatGraphic} viewBox="0 0 120 84" aria-hidden="true">
        {nodes.map(([x, y], index) => (
          <line key={`c${index}`} className={styles.flow} x1={center[0]} y1={center[1]} x2={x} y2={y} />
        ))}
        {nodes.map(([x, y], index) => {
          const [nx, ny] = nodes[(index + 1) % nodes.length];
          return <line key={`r${index}`} className={styles.faint} x1={x} y1={y} x2={nx} y2={ny} />;
        })}
        {nodes.map(([x, y], index) => (
          <circle key={`n${index}`} className={styles.graphicNode} cx={x} cy={y} r="4" />
        ))}
        <circle className={styles.pulse} cx={center[0]} cy={center[1]} r="9" />
        <circle className={styles.graphicDot} cx={center[0]} cy={center[1]} r="5" />
      </svg>
    );
  }
  return (
    <svg className={styles.formatGraphic} viewBox="0 0 120 84" aria-hidden="true">
      <g className={styles.orbit}>
        <circle className={styles.meetCircle} cx="46" cy="34" r="24" />
        <circle className={styles.meetCircle} cx="74" cy="34" r="24" />
        <circle className={styles.meetCircle} cx="60" cy="56" r="24" />
      </g>
      <circle className={styles.graphicDot} cx="40" cy="28" r="3" />
      <circle className={styles.graphicDot} cx="80" cy="28" r="3" />
      <circle className={styles.graphicDot} cx="60" cy="64" r="3" />
    </svg>
  );
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A number that counts up from zero the first time it scrolls into view. */
function CountUp({ value, decimals = 0, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const format = (n) => `${prefix}${n.toFixed(decimals)}${suffix}`;
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    element.textContent = format(0);
    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - t) ** 4;
          element.textContent = format(value * eased);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return <span ref={ref}>{format(value)}</span>;
}

/** How far the program period has run, as a bar from the first to the last year. */
/**
 * The join steps play in order once the list scrolls into view: marker and
 * text of step 1, then the line to step 2, then step 2, and so on. Without
 * JavaScript, or with reduced motion, everything is simply shown.
 */
function JoinSteps({ steps }) {
  const ref = useRef(null);
  const [state, setState] = useState('static');

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    setState('armed');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState('play');
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const stateClass = { armed: styles.stepsArmed, play: styles.stepsPlay }[state] || '';

  return (
    <ol ref={ref} className={`${styles.steps} ${stateClass}`}>
      {steps.map(({ title, text, link }, index) => (
        <li key={title} style={{ '--i': index }}>
          <span className={styles.stepMarker} aria-hidden="true">
            {index + 1}
          </span>
          <h3>{title}</h3>
          <p>{text}</p>
          <Link to={link.to}>{link.label} →</Link>
        </li>
      ))}
    </ol>
  );
}

// Icons of the six goals, keyed by `icon` in acceleratorFocusAreas.
const goalIcons = {
  financing: SavingsOutlinedIcon,
  docs: ArticleOutlinedIcon,
  community: PublicOutlinedIcon,
  dataspaces: HubOutlinedIcon,
  strategy: InsightsOutlinedIcon,
  events: Diversity3OutlinedIcon,
};

/**
 * The six goals as tabs: the list on the left, the selected goal in a large
 * panel on the right. On wide screens the goals cycle on their own, over and
 * over, while the section is in view. Picking a goal (click or arrow keys)
 * stops the cycle; clicking anywhere else, or moving the keyboard focus out
 * of the goals, starts it again. With reduced motion,
 * or on narrow screens where the list is an accordion, nothing cycles.
 */
// How long each goal stays before the next one comes up.
const GOAL_INTERVAL_MS = 3500;

function GoalExplorer({ goals }) {
  const ref = useRef(null);
  const tabRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [inView, setInView] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    const wide = window.matchMedia('(min-width: 997px)');
    const updateAuto = () => setAuto(wide.matches);
    updateAuto();
    wide.addEventListener('change', updateAuto);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(element);
    return () => {
      wide.removeEventListener('change', updateAuto);
      observer.disconnect();
    };
  }, []);

  // A click outside the goals lets the cycle continue.
  useEffect(() => {
    if (!stopped) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setStopped(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [stopped]);

  // Move on to the next goal after a while, round and round, until someone picks one.
  const running = auto && inView && !stopped;
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % goals.length), GOAL_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, goals.length]);

  const select = (index, focus = false) => {
    setStopped(true);
    const next = (index + goals.length) % goals.length;
    setActive(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event) => {
    const moves = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: goals.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key], true);
    }
  };

  const goal = goals[active];
  const Icon = goalIcons[goal.icon] || RocketLaunchOutlinedIcon;

  return (
    <div
      ref={ref}
      className={styles.goalExplorer}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setStopped(false);
      }}
    >
      <div role="tablist" aria-label="Goals" aria-orientation="vertical" className={styles.goalTabs} onKeyDown={onKeyDown}>
        {goals.map(({ id, title, description }, index) => {
          const selected = index === active;
          return (
            <button
              key={id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`goal-tab-${id}`}
              aria-selected={selected}
              aria-controls="goal-panel"
              tabIndex={selected ? 0 : -1}
              className={`${styles.goalTab} ${selected ? styles.goalTabActive : ''}`}
              onClick={() => select(index)}
            >
              <span className={styles.goalTabNumber}>0{index + 1}</span>
              <span className={styles.goalTabTitle}>{title}</span>
              <span className={styles.goalTabText}>{description}</span>
            </button>
          );
        })}
      </div>

      <div id="goal-panel" role="tabpanel" aria-labelledby={`goal-tab-${goal.id}`} className={styles.goalPanel}>
        <div key={goal.id} className={styles.goalPanelInner}>
          <div className={styles.goalPanelTop}>
            <span className={styles.goalIcon}>
              <Icon aria-hidden="true" />
            </span>
            <span className={styles.goalBigNumber} aria-hidden="true">
              0{active + 1}
            </span>
          </div>
          <h3>{goal.title}</h3>
          <p>{goal.description}</p>
          <p className={styles.goalCount}>
            Goal {active + 1} of {goals.length}
          </p>
        </div>
      </div>
    </div>
  );
}

function ProgramTimeline() {
  const [firstYear, lastYear] = acceleratorPeriod.split('-').map((year) => Number(year.trim()));
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const start = new Date(firstYear, 0, 1);
  const end = new Date(lastYear + 1, 0, 1);
  const share = now ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0;
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const currentYear = now ? Math.min(years.length, Math.max(1, now.getFullYear() - firstYear + 1)) : null;
  return (
    <div className={styles.timeline}>
      <div className={styles.timelineTrack} aria-hidden="true">
        <span className={styles.timelineFill} style={{ transform: `scaleX(${share})` }} />
      </div>
      <div className={styles.timelineYears} aria-hidden="true">
        {years.map((year) => (
          <span key={year}>{year}</span>
        ))}
      </div>
      {currentYear && (
        <p className={styles.timelineNote}>
          Year {currentYear} of {years.length}
        </p>
      )}
    </div>
  );
}

const audiences = [
  {
    icon: CodeOutlinedIcon,
    title: 'Projects',
    description:
      'Open-source projects that want to join Eclipse Tractus-X or grow inside it, with clearer documentation, release and quality processes.',
    cta: { label: 'Read the release process', to: '/docs/oss/release-process' },
  },
  {
    icon: GroupsOutlinedIcon,
    title: 'Developers',
    description:
      'Developers who want to make their first contribution or take on more responsibility, and meet the community at hackathons and Community Days.',
    cta: { label: 'How to contribute', to: '/docs/oss/how-to-contribute' },
  },
  {
    icon: BusinessOutlinedIcon,
    title: 'Organizations',
    description:
      'Companies, institutions and dataspace initiatives, including those beyond Catena-X, that want to use Tractus-X and shape it with the community.',
    cta: { label: 'Ways to contribute', to: '/Contribute' },
  },
];

// TODO(accelerator owners): confirm or extend these steps.
const joinSteps = [
  {
    title: 'Meet the community',
    text: 'Join the Community Office Hour, every Friday from 10:05 to 11:00 (Europe/Berlin). It is open to everyone, and the right place to ask about the Accelerator.',
    link: { label: 'Open meetings', to: OFFICE_HOUR },
  },
  {
    title: 'Get set up',
    text: 'Follow the getting started guide to find your way around the repositories, the tooling and the way the community works.',
    link: { label: 'Getting started', to: '/docs/getting-started' },
  },
  {
    title: 'Make your first contribution',
    text: 'Pick an issue, open a pull request and get feedback from committers. The contribution guide explains each step.',
    link: { label: 'How to contribute', to: '/docs/oss/how-to-contribute' },
  },
  {
    title: 'Build with us at an event',
    text: 'Hackathons, thinkathons and the Community Days bring newcomers and experienced members together to work on real challenges.',
    link: { label: 'See the events', to: '#events' },
  },
];

const channels = [
  {
    icon: MailOutlineIcon,
    title: 'Mailing list',
    text: 'Announcements and discussions of the developer community.',
    href: MAILING_LIST,
  },
  {
    icon: ChatOutlinedIcon,
    title: 'Matrix',
    text: 'Chat with the community in the Tractus-X developer channel.',
    href: MATRIX,
  },
  {
    icon: ArticleOutlinedIcon,
    title: 'TX News blog',
    text: 'Event invitations, recaps and project news.',
    to: '/blog',
  },
];

// Accelerator questions of the shared FAQ (data/tractusxFaq.js), also shown on /AboutUs/faq.
const acceleratorFaq = faqCategories.find(({ id }) => id === 'tractus-x-accelerator').questions;

// Sections listed in the sticky in-page navigation, in page order.
const pageSections = [
  { id: 'about', label: 'About' },
  { id: 'offer', label: 'Goals' },
  { id: 'audience', label: 'Who it is for' },
  { id: 'join', label: 'How to join' },
  { id: 'events', label: 'Events' },
  { id: 'media', label: 'Coming soon' },
  { id: 'partners', label: 'Partners' },
  { id: 'contact', label: 'Contact' },
  { id: 'faq', label: 'FAQ' },
];

const pageSectionIds = pageSections.map(({ id }) => id);

/** Id of the section currently in view, for the in-page navigation. */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      // A section counts as current while it crosses the upper part of the viewport.
      { rootMargin: '-20% 0px -60% 0px' }
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/** Sticky navigation to the sections of the page. */
function SectionNav() {
  const active = useActiveSection(pageSectionIds);
  const listRef = useRef(null);
  const progressRef = useRef(null);
  // A thin bar under the navigation shows how far down the page the reader is.
  useEffect(() => {
    let frame = null;
    const update = () => {
      frame = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const share = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${share})`;
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);
  // On narrow screens the list scrolls sideways: keep the current section's link in view
  // without moving the page itself.
  useEffect(() => {
    const list = listRef.current;
    const link = list && list.querySelector('[aria-current]');
    if (!link) return;
    const left = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className={styles.sectionNav} aria-label="On this page">
      <ul ref={listRef}>
        {pageSections.map(({ id, label }) => (
          <li key={id}>
            <Link to={`#${id}`} aria-current={active === id ? 'location' : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <span ref={progressRef} className={styles.navProgress} aria-hidden="true" />
    </nav>
  );
}

const partners = acceleratorPartnerIds
  .map((id) => tractusxOrganizations.find((organization) => organization.id === id))
  .filter(Boolean);

const logoSrc = (id) => acceleratorLogos.find((logo) => logo.id === id).src;

/** Section with an eyebrow, a heading and an optional intro, as on the About Us page. */
function Section({ id, eyebrow, title, intro, children }) {
  // Register the anchor so in-page links pass Docusaurus' broken anchor check.
  useBrokenLinks().collectAnchor(id);
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {children}
    </section>
  );
}

/** The opening "What the Accelerator is" section, with its anchor registered. */
function AboutSection({ children }) {
  useBrokenLinks().collectAnchor('about');
  return (
    <section id="about" className={styles.intro} aria-labelledby="purpose-title">
      {children}
    </section>
  );
}

export default function AcceleratorPage() {
  const lightLogo = useBaseUrl(logoSrc('color-dark-text'));
  const darkLogo = useBaseUrl(logoSrc('color-light-text'));
  const period = acceleratorPeriod.replace(' - ', ' – ');
  const [openFaqIds, setOpenFaqIds] = useState(() => new Set());
  const toggleFaq = (id, open) =>
    setOpenFaqIds((current) => {
      if (current.has(id) === open) return current;
      const next = new Set(current);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <Layout
      title="Tractus-X Accelerator"
      description="The Tractus-X Accelerator strengthens the Eclipse Tractus-X community: financing models, better documentation and processes, a worldwide community, new dataspace initiatives, strategy and events. It is not a software development project."
    >
      <header className={heroStyles.about_header}>
        <ThemedImage
          alt=""
          sources={{
            light: useBaseUrl('/img/main-bg-light.png'),
            dark: useBaseUrl('/img/main_bg-min.png'),
          }}
          className={heroStyles.hero_bg}
        />
        <div className={`${heroStyles.container} ${styles.heroContainer}`}>
          <div className={styles.heroLogo}>
            <ThemedImage alt="" aria-hidden="true" sources={{ light: lightLogo, dark: darkLogo }} />
          </div>
          <div className={heroStyles.information_container}>
            <p className={styles.heroEyebrow}>
              <RocketLaunchOutlinedIcon aria-hidden="true" /> {period}
            </p>
            <h1 className="headers-title-h1">Tractus-X Accelerator</h1>
            <p className={heroStyles.subtitle}>
              Strengthening the Eclipse Tractus-X community: financing models, better documentation and
              processes, a worldwide community of contributors and new dataspace initiatives beyond
              Catena-X.
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.outlinedbutton} to="#join">
                How to join
              </Link>
              <Link className={styles.textButton} to={OFFICE_HOUR}>
                Join an open meeting →
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className={styles.content}>
        <SectionNav />
        <div className={styles.container}>
          <AboutSection>
            <div className={styles.introHeading}>
              <p className={styles.eyebrow}>What the Accelerator is</p>
              <h2 id="purpose-title">Helping the Eclipse Tractus-X community grow</h2>
            </div>
            <div className={styles.introBody}>
              <p className={styles.lead}>
                Eclipse Tractus-X builds open-source software for dataspaces, together with an
                international community. The Tractus-X Accelerator makes it easier for that
                community to grow, to stay funded and to work together.
              </p>
              <p>
                We work on financing, documentation and processes, connect people across countries
                and industries, and open Tractus-X to dataspace initiatives beyond Catena-X. We
                don't write the software ourselves: that stays with the open-source projects, their
                contributors and committers.
              </p>
            </div>
            <dl className={styles.facts}>
              {facts.map(({ value, count, decimals, prefix, suffix, label, timeline }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {count === undefined ? (
                      value
                    ) : (
                      <CountUp value={count} decimals={decimals} prefix={prefix} suffix={suffix} />
                    )}
                    {timeline && <ProgramTimeline />}
                  </dd>
                </div>
              ))}
            </dl>
          </AboutSection>

          <Section
            id="offer"
            eyebrow="What we work on"
            title="Six goals for the community"
            intro="Together, they make Eclipse Tractus-X easier to fund, to join and to build on."
          >
            <GoalExplorer goals={acceleratorFocusAreas} />
          </Section>

          <Section
            id="audience"
            eyebrow="Who it is for"
            title="Made for projects, developers and organizations"
          >
            <ul className={styles.audiences}>
              {audiences.map(({ icon: Icon, title, description, cta }) => (
                <li key={title} className={styles.reveal}>
                  <Icon className={styles.audienceIcon} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Link to={cta.to}>{cta.label} →</Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="join"
            eyebrow="How to join"
            title="Your way into the community"
            intro="No invitation needed. Four steps, all through the community's open channels."
          >
            <JoinSteps steps={joinSteps} />
          </Section>

          <Section
            id="events"
            eyebrow="Events"
            title="Build, think and collaborate together"
            intro="The Accelerator organizes events that bring the community together more often, in three formats."
          >
            <ul className={styles.formats}>
              {acceleratorEventFormats.map(({ id, icon, verb, title, description, highlights }) => {
                const Icon = formatIcons[icon];
                return (
                  <li key={id} className={`${styles.formatCard} ${styles.reveal}`}>
                    <div className={styles.formatTop}>
                      <span className={styles.formatIcon}>
                        <Icon aria-hidden="true" />
                      </span>
                      <FormatGraphic icon={icon} />
                    </div>
                    <p className={styles.formatVerb} aria-hidden="true">
                      {verb}
                    </p>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <ul className={styles.formatTags} aria-label={`${title} at a glance`}>
                      {highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <div className={styles.sectionAction}>
              <Link className={styles.outlinedbutton} to={OFFICE_HOUR}>
                See community events
              </Link>
            </div>
          </Section>

          <Section
            id="media"
            eyebrow="Coming soon"
            title="Watch and listen"
            intro="New formats to follow the community between events."
          >
            <ul className={styles.media}>
              {comingSoon.map(({ icon: Icon, kind, title, text }) => (
                <li key={title} className={styles.reveal}>
                  <div className={styles.mediaFrame} aria-hidden="true">
                    <span className={styles.soonBadge}>Coming soon</span>
                    <Icon className={styles.mediaIcon} />
                    {kind === 'audio' ? (
                      <span className={styles.wave}>
                        {Array.from({ length: 24 }, (_, i) => (
                          <span key={i} style={{ '--bar': i }} />
                        ))}
                      </span>
                    ) : (
                      <span className={styles.scrubber}>
                        <span />
                      </span>
                    )}
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
            <div className={styles.sectionAction}>
              <Link className={styles.outlinedbutton} to="/blog">
                Follow the TX News blog
              </Link>
            </div>
          </Section>

          <Section
            id="partners"
            eyebrow="Partners and funding"
            title="Who makes it happen"
            intro="The partners of the Tractus-X Accelerator and its public funding."
          >
            <ul className={styles.partners}>
              {partners.map(({ id, name, logo, url, acceleratorLogoScale }) => (
                <li key={id}>
                  <a href={url} title={name} target="_blank" rel="noopener noreferrer">
                    <img
                      src={logo}
                      alt={`${name} logo`}
                      loading="lazy"
                      style={
                        acceleratorLogoScale
                          ? { transform: `scale(${acceleratorLogoScale})` }
                          : undefined
                      }
                    />
                  </a>
                </li>
              ))}
            </ul>
            <FundingBadge />
          </Section>

          <Section
            id="contact"
            eyebrow="Stay in touch"
            title="Questions about the Accelerator?"
            intro="Bring them to the Community Office Hour or reach the community on these channels."
          >
            <ul className={styles.cards}>
              {channels.map(({ icon: Icon, title, text, href, to }) => (
                <li key={title} className={styles.infoCard}>
                  <Icon className={styles.cardIcon} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      Open {title} →
                    </a>
                  ) : (
                    <Link to={to}>Read the blog →</Link>
                  )}
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="faq"
            eyebrow="FAQ"
            title="Frequently asked questions"
            intro="Short answers about the Tractus-X Accelerator."
          >
            <FaqAccordion items={acceleratorFaq} openIds={openFaqIds} onToggle={toggleFaq} />
            <div className={styles.sectionAction}>
              <Link className={styles.outlinedbutton} to="/AboutUs/faq">
                Find more questions and answers
              </Link>
            </div>
          </Section>
        </div>
      </main>
    </Layout>
  );
}
