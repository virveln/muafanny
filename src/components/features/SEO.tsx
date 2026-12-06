
import { useEffect } from "react";
import type { PageSEO } from "../../data/seo";

interface SEOProps {
  data: PageSEO;
}

export function SEO({ data }: SEOProps) {
  useEffect(() => {
    document.title = data.title;

    const setMeta = (
      attribute: "name" | "property",
      key: string,
      content: string,
    ) => {
      const tags = document.head.querySelectorAll<HTMLMetaElement>(
        `meta[${attribute}="${key}"]`,
      );
      const tag = tags[0] ?? document.createElement("meta");
      tag.setAttribute(attribute, key);
      tag.content = content;
      if (!tag.isConnected) document.head.append(tag);
      tags.forEach((duplicate, index) => {
        if (index > 0) duplicate.remove();
      });
    };

    const canonicalTags = document.head.querySelectorAll<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    const canonicalTag = canonicalTags[0] ?? document.createElement("link");
    canonicalTag.rel = "canonical";
    canonicalTag.href = data.canonical;
    if (!canonicalTag.isConnected) document.head.append(canonicalTag);
    canonicalTags.forEach((duplicate, index) => {
      if (index > 0) duplicate.remove();
    });

    setMeta("name", "description", data.description);
    setMeta("name", "robots", data.robots ?? "index, follow");
    setMeta("property", "og:type", data.ogType);
    setMeta("property", "og:title", data.ogTitle);
    setMeta("property", "og:description", data.ogDescription);
    setMeta("property", "og:image", data.ogImage);
    setMeta("property", "og:url", data.canonical);
    setMeta("property", "og:locale", "sv_SE");
  }, [data]);

  return null;
}
