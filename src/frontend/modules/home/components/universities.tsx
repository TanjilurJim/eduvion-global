"use client";

import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import Image from "next/image";

// Two identical groups make the loop seamless. Only the first is read aloud.
export default function Universities() {
  const { featuredUniversities } = useSiteData();
  const items = featuredUniversities.items;

  if (items.length === 0) return null;

  return (
    <section
      className="schools wrap"
      aria-label={featuredUniversities.heading || "Featured universities"}
    >
      <div className="schoolTitle">
        <h2>{featuredUniversities.heading || "Featured universities"}</h2>
      </div>
      <div className="ribbon">
        <div className="belt">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1}>
              {items.map((school, idx) => (
                <Image
                  key={`${school.name}-${idx}-${copy}`}
                  src={school.logoUrl}
                  width={184}
                  height={70}
                  unoptimized={!school.logoUrl.startsWith("/landing/")}
                  alt={school.name}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
