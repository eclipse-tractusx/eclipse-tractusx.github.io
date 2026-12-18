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

const assert = require('node:assert/strict');
const {test} = require('node:test');
const {retainAncestorChunks} = require('./prune-preview');

test('keeps all parent route chunks and context for retained pages', () => {
  const routes = {
    '/pr/123/community-aaa': {__comp: 'docs-root', __context: {plugin: 'plugin'}},
    '/pr/123/community-bbb': {__comp: 'version-root', __props: 'version-data'},
    '/pr/123/community-ccc': {__comp: 'doc-root'},
    '/pr/123/community/open-meetings-ddd': {__comp: 'doc-item', content: 'meetings'},
    '/pr/123/community/other-eee': {__comp: 'doc-item', content: 'other'},
    '/pr/123/communities-fff': {__comp: 'unrelated'},
  };
  const kept = new Set(['existing']);
  retainAncestorChunks(routes, new Set(['/pr/123/community/open-meetings']), kept);
  assert.deepEqual(kept, new Set([
    'existing', 'docs-root', 'plugin', 'version-root', 'version-data',
    'doc-root', 'doc-item', 'meetings',
  ]));
});

test('does not retain a parent for a different path segment', () => {
  const routes = {
    '/pr/123/community-aaa': {__comp: 'community'},
    '/pr/123/communities/item-bbb': {content: 'item'},
  };
  const kept = new Set();
  retainAncestorChunks(routes, new Set(['/pr/123/communities/item']), kept);
  assert.deepEqual(kept, new Set(['item']));
});
