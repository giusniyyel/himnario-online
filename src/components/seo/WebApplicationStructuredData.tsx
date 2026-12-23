import { absoluteUrl, site } from "@/lib/site-metadata";

export function WebApplicationStructuredData() {
  const webApplication = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    applicationCategory: "MusicApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "MXN"
    },
    inLanguage: site.language,
    url: absoluteUrl("/"),
    image: absoluteUrl("/icon.svg"),
    publisher: {
      "@type": "Organization",
      name: site.organization,
      url: absoluteUrl("/")
    }
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplication) }} />;
}
