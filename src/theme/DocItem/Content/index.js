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

import React from 'react';
import Content from '@theme-original/DocItem/Content';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import FundingBadge from '@site/src/components/FundingBadge';
import { getKitFundingByPath } from '@site/data/kitsData';
import styles from './styles.module.css';

// Accepts 'bmwe', ['bmwe', ...] or [{ funder: 'bmwe', label: '...' }, ...].
const toEntries = (value) =>
  (Array.isArray(value) ? value : value ? [value] : [])
    .map((entry) => (typeof entry === 'string' ? { funder: entry } : entry))
    .filter((entry) => entry?.funder);

/**
 * Doc content with optional "supported by" funding logos below it (before the
 * previous / next page links), like the
 * `funding` front matter key of blog posts and newsletters. Logos come from:
 *  - the `funding` field of the KIT in data/kitsData.js (every page and every
 *    version of that KIT), and
 *  - the `funding` front matter key of a single page, e.g. `funding: bmwe` or
 *    `funding: [bmwe, eu-nextgenerationeu]`; `funding: false` hides them there.
 * Funders are keys of FUNDERS in src/components/FundingBadge.
 */
export default function ContentWrapper(props) {
  const { metadata, frontMatter } = useDoc();
  const entries =
    frontMatter.funding === false
      ? []
      : [...toEntries(getKitFundingByPath(metadata.permalink)), ...toEntries(frontMatter.funding)].filter(
          (entry, i, all) => all.findIndex((e) => e.funder === entry.funder) === i,
        );

  if (entries.length === 0) return <Content {...props} />;

  return (
    <>
      <Content {...props} />
      <div className={styles.funding}>
        {entries.map(({ funder, label }) => (
          <FundingBadge key={funder} funder={funder} label={label} showAmount={false} className={styles.badge} />
        ))}
      </div>
    </>
  );
}
