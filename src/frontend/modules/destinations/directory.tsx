"use client";
import { useState } from "react";
import { Search, Send } from "lucide-react";
import { Button } from "@/frontend/shared/components/ui/button";
import { studyEnquiry } from "../home/components/study-enquiry";

const batch = 8;

export function Directory({ country, groups }: {
  country: string;
  groups: Record<string, string[]>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(batch);
  const matches = Object.entries(groups)
    .filter(([type]) => !category || type === category)
    .flatMap(([type, names]) => names.map((name) => ({ type, name })))
    .filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section id="directory" className="wrap countryDirectory">
      <p className="label">{country} directory</p>
      <h2>Find a <em>study provider.</em></h2>
      <div className="providerFilters">
        <label>
          <Search aria-hidden="true" size={20} />
          <input type="search" aria-label="Search by name" placeholder="Search by name"
            value={query} onChange={(event) => {
              setQuery(event.target.value);
              setLimit(batch);
            }} />
        </label>
        <select aria-label="Provider type" value={category} onChange={(event) => {
          setCategory(event.target.value);
          setLimit(batch);
        }}>
          <option value="">All provider types</option>
          {Object.keys(groups).map((type) => <option key={type}>{type}</option>)}
        </select>
      </div>
      <p role="status">{matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length} entries` : "No matches. Try another name or provider type."}</p>
      <ul>
        {matches.slice(0, limit).map(({ name, type }) => (
          <li key={name}>
            <a href={studyEnquiry(country, name)} target="_blank" rel="noopener noreferrer">
              <span>{name} <small>{type}</small><span className="sr-only"> — Ask on WhatsApp (opens a new tab)</span></span>
              <Send size={19} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      {limit < matches.length && (
        <Button variant="unstyled" onClick={() => setLimit(limit + batch)}>Show more entries</Button>
      )}
      <p>Choose an entry to ask Eduvion on WhatsApp. This list includes education groups and earlier provider names. Confirm the current provider, course and intake before applying.</p>
    </section>
  );
}
