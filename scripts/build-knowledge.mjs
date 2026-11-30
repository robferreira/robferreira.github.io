#!/usr/bin/env node
/**
 * Builds data/knowledge-base.json from public JSON sources.
 * Usage: node scripts/build-knowledge.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'data');

function readJson(name) {
  return JSON.parse(readFileSync(join(dataDir, `${name}.json`), 'utf8'));
}

function pick(value, lang) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.en || value.pt || '';
}

function localized(value) {
  if (value == null) return { pt: '', en: '' };
  if (typeof value === 'string') return { pt: value, en: value };
  return { pt: value.pt || value.en || '', en: value.en || value.pt || '' };
}

function add(chunks, item) {
  const title = localized(item.title);
  const text = localized(item.text);
  if (!text.pt.trim() && !text.en.trim()) return;
  chunks.push({
    id: item.id,
    type: item.type,
    source: item.source,
    title,
    text,
    url: item.url || null,
    tags: item.tags || []
  });
}

const profile = readJson('profile');
const career = readJson('career');
const skills = readJson('skills');
const projects = readJson('projects');
const tools = readJson('tools');
const medium = readJson('medium-posts');

const chunks = [];

add(chunks, {
  id: 'profile-bio',
  type: 'profile',
  source: 'profile.json',
  title: { pt: 'Biografia', en: 'Biography' },
  text: profile.bio,
  url: '/',
  tags: ['profile', 'about']
});

(profile.about || []).forEach((para, i) => {
  add(chunks, {
    id: `profile-about-${i}`,
    type: 'profile',
    source: 'profile.json',
    title: { pt: `Sobre (${i + 1})`, en: `About (${i + 1})` },
    text: para,
    url: '/#about',
    tags: ['profile', 'about']
  });
});

(profile.pillars || []).forEach((p) => {
  add(chunks, {
    id: `pillar-${p.id}`,
    type: 'profile',
    source: 'profile.json',
    title: p.title,
    text: p.text,
    url: '/#about',
    tags: ['pillar', p.id]
  });
});

(career.jobs || []).forEach((job) => {
  add(chunks, {
    id: `career-${job.id}`,
    type: 'career',
    source: 'career.json',
    title: { pt: `${job.company} — carreira`, en: `${job.company} — career` },
    text: {
      pt: `${job.company}. Cargos: ${(job.roles || []).map((r) => pick(r.title, 'pt')).join('; ')}. ${pick(job.summary, 'pt')}`,
      en: `${job.company}. Roles: ${(job.roles || []).map((r) => pick(r.title, 'en')).join('; ')}. ${pick(job.summary, 'en')}`
    },
    url: '/career/',
    tags: ['career', job.id]
  });
});

(skills.skills || []).forEach((skill) => {
  const evidence = (skill.evidence || []).map((e) => `${e.type}:${e.id}`).join(', ');
  add(chunks, {
    id: `skill-${skill.id}`,
    type: 'skill',
    source: 'skills.json',
    title: skill.name,
    text: {
      pt: `Competência: ${pick(skill.name, 'pt')}. Evidências públicas: ${evidence || 'n/d'}.`,
      en: `Skill: ${pick(skill.name, 'en')}. Public evidence: ${evidence || 'n/a'}.`
    },
    url: '/career/',
    tags: ['skill', skill.category]
  });
});

(projects.projects || []).forEach((project) => {
  add(chunks, {
    id: `project-${project.id}`,
    type: 'project',
    source: 'projects.json',
    title: { pt: project.name, en: project.name },
    text: {
      pt: `${project.name}. ${pick(project.description, 'pt')} Tecnologias: ${(project.technologies || []).join(', ')}. ${(project.learnings?.pt || []).join(' ')}`,
      en: `${project.name}. ${pick(project.description, 'en')} Technologies: ${(project.technologies || []).join(', ')}. ${(project.learnings?.en || []).join(' ')}`
    },
    url: `/projects/${project.slug}/`,
    tags: ['project', project.category, ...(project.technologies || []).map((t) => String(t).toLowerCase())]
  });
});

(tools.tools || []).filter((t) => !t.external && !t.hidden).forEach((tool) => {
  add(chunks, {
    id: `tool-${tool.id}`,
    type: 'tool',
    source: 'tools.json',
    title: tool.title,
    text: tool.description,
    url: tool.path,
    tags: ['tool', ...(tool.categories || []), ...(tool.keywords || [])]
  });
});

(medium.posts || []).slice(0, 30).forEach((post, i) => {
  add(chunks, {
    id: `article-${post.id || post.guid || i}`,
    type: 'article',
    source: 'medium-posts.json',
    title: { pt: post.title, en: post.title },
    text: { pt: post.excerpt || post.summary || post.title, en: post.excerpt || post.summary || post.title },
    url: post.link || post.url,
    tags: ['article', 'medium']
  });
});

const hashInput = JSON.stringify(chunks);
const hash = createHash('sha256').update(hashInput).digest('hex').slice(0, 16);
const final = {
  schemaVersion: 1,
  updatedAt: new Date().toISOString().slice(0, 10),
  hash,
  count: chunks.length,
  docs: chunks
};

writeFileSync(join(dataDir, 'knowledge-base.json'), `${JSON.stringify(final, null, 2)}\n`);
console.log(`knowledge-base.json → ${chunks.length} chunks (hash ${hash})`);
