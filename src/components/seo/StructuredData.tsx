import { absoluteUrl, site } from "@/lib/site-metadata";

export function StructuredData() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.organization,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg")
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    inLanguage: site.language,
    url: absoluteUrl("/"),
    publisher: {
      "@type": "Organization",
      name: site.organization,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon.svg")
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/buscar")}?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
    </>
  );
}
