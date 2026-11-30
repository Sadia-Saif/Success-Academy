'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import { resources, source } from './catalog';
import './resources.css';

const categories = [...new Set(resources.map(({ category }) => category))].sort();

export default function Resources() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = resources.filter((resource) => {
    const searchText = [resource.title, resource.description, resource.category,
      ...resource.links.map(({ label }) => label)].join(' ').toLowerCase();
    return (!category || resource.category === category) &&
      terms.every((term) => searchText.includes(term));
  });

  return (
    <main className="academy-resources">
      <div className="resource-inner">
        <nav aria-label="Academy navigation" className="resource-nav">
          <Link href="/"><ArrowLeft size={16} aria-hidden /> Success Academy</Link>
          <Link href="/engineering">Engineering classroom</Link>
        </nav>
        <header className="resource-header">
          <h1>Resources Hub</h1>
          <p>Explore tools, guides and examples from Scaling with Soltane alongside your academy courses.</p>
          <a href={source} target="_blank" rel="noopener noreferrer">
            Open publisher’s hub <ArrowUpRight size={16} aria-hidden />
          </a>
        </header>
        <div className="resource-filters">
          <label><span>Search resources</span><span className="resource-search">
            <Search size={18} aria-hidden />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder="Try Blender, HubSpot or Claude Code" />
          </span></label>
          <label><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select></label>
        </div>
        <p className="resource-count" role="status">{matches.length} {matches.length === 1 ? 'resource' : 'resources'}</p>
        {matches.length ? <div className="resource-grid">
          {matches.map(({ id, title, category, description, links }) => (
            <article className="resource-card" key={id} id={id}>
              <p className="resource-category">{category}</p>
              <h2>{title}</h2>
              <p>{description}</p>
              {links.length > 0 && <ul>
                {links.map(({ label, url }) => <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label || new URL(url).hostname} <ArrowUpRight size={14} aria-hidden />
                  </a>
                </li>)}
              </ul>}
              <a className="resource-guide" href={source + '#' + id} target="_blank" rel="noopener noreferrer">
                View publisher’s entry <ArrowUpRight size={15} aria-hidden />
              </a>
            </article>
          ))}
        </div> : <div className="resource-empty">
          <p>No resources match your filters.</p>
          <button onClick={() => { setQuery(''); setCategory(''); }}>Clear filters</button>
        </div>}
      </div>
    </main>
  );
}
