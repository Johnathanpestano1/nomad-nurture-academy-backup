import { useEffect } from 'react';

interface SEOMetaProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  structuredData?: object;
  noindex?: boolean;
}

export function SEOMeta({
  title,
  description,
  keywords = "worldschooling, nomad education, travel learning, homeschool travel, educational apps, AI tutoring, offline learning, curriculum standards",
  canonical,
  ogTitle,
  ogDescription,
  ogImage = "/api/og-image", // Default OG image endpoint
  ogType = "website",
  twitterCard = "summary_large_image",
  structuredData,
  noindex = false
}: SEOMetaProps) {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Helper function to update or create meta tags
    const updateMetaTag = (name: string, content: string, property: boolean = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update basic meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    
    if (noindex) {
      updateMetaTag('robots', 'noindex, nofollow');
    } else {
      updateMetaTag('robots', 'index, follow');
    }

    // Update Open Graph tags
    updateMetaTag('og:title', ogTitle || title, true);
    updateMetaTag('og:description', ogDescription || description, true);
    updateMetaTag('og:type', ogType, true);
    updateMetaTag('og:image', ogImage, true);
    updateMetaTag('og:url', window.location.href, true);
    updateMetaTag('og:site_name', 'Nomad Nurture Academy', true);

    // Update Twitter Card tags
    updateMetaTag('twitter:card', twitterCard);
    updateMetaTag('twitter:title', ogTitle || title);
    updateMetaTag('twitter:description', ogDescription || description);
    updateMetaTag('twitter:image', ogImage);
    updateMetaTag('twitter:site', '@nomadnurture');
    updateMetaTag('twitter:creator', '@nomadnurture');

    // Update canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical || window.location.href;

    // Add structured data
    if (structuredData) {
      let scriptTag = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(structuredData);
    }

    // Add additional SEO tags
    updateMetaTag('author', 'Nomad Nurture Academy');
    updateMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=5');
    updateMetaTag('theme-color', '#8B5CF6');
    updateMetaTag('mobile-web-app-capable', 'yes');
    updateMetaTag('apple-mobile-web-app-capable', 'yes');
    updateMetaTag('apple-mobile-web-app-status-bar-style', 'default');
    updateMetaTag('apple-mobile-web-app-title', 'Nomad Nurture Academy');
    
    // Language and geo tags
    updateMetaTag('language', 'en');
    updateMetaTag('geo.region', 'Global');
    updateMetaTag('geo.placename', 'Worldwide');
    
    // Additional marketing meta tags
    updateMetaTag('application-name', 'Nomad Nurture Academy');
    updateMetaTag('msapplication-TileColor', '#8B5CF6');
    updateMetaTag('msapplication-tooltip', 'Worldschooling Learning Platform');

  }, [title, description, keywords, canonical, ogTitle, ogDescription, ogImage, ogType, twitterCard, structuredData, noindex]);

  return null; // This component doesn't render anything
}

// Pre-defined structured data schemas
export const createOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Nomad Nurture Academy",
  "alternateName": "NNA",
  "url": "https://nomadnurture.app",
  "logo": "https://nomadnurture.app/logo.png",
  "description": "The world's first AI-powered worldschooling learning platform designed for traveling families and nomad education.",
  "foundingDate": "2024",
  "founders": [
    {
      "@type": "Person",
      "name": "Nomad Nurture Academy Team"
    }
  ],
  "sameAs": [
    "https://twitter.com/nomadnurture",
    "https://linkedin.com/company/nomadnurture",
    "https://instagram.com/nomadnurture"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-800-NOMAD-NURTURE",
    "contactType": "Customer Support",
    "availableLanguage": ["English"]
  },
  "areaServed": "Worldwide",
  "knowsAbout": [
    "Worldschooling",
    "Nomad Education", 
    "Travel Learning",
    "Homeschool Travel",
    "Educational Technology",
    "AI Tutoring",
    "Curriculum Standards"
  ]
});

export const createSoftwareApplicationSchema = (pageName: string) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Nomad Nurture Academy",
  "description": "AI-powered worldschooling learning app with offline capabilities, curriculum standards compliance, and cultural immersion features for traveling families.",
  "url": "https://nomadnurture.app",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": ["Web", "iOS", "Android"],
  "offers": [
    {
      "@type": "Offer",
      "category": "Explorer Plan",
      "price": "0",
      "priceCurrency": "USD",
      "description": "Free plan with 3 activities and basic features"
    },
    {
      "@type": "Offer", 
      "category": "Adventurer Plan",
      "price": "29",
      "priceCurrency": "USD",
      "description": "Premium plan with unlimited activities, AI tutoring, and progress tracking"
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "2,847",
    "bestRating": "5"
  },
  "author": {
    "@type": "Organization",
    "name": "Nomad Nurture Academy"
  },
  "datePublished": "2024-01-01",
  "softwareVersion": "2.0",
  "screenshot": "https://nomadnurture.app/screenshots/main.png",
  "downloadUrl": "https://nomadnurture.app",
  "featureList": [
    "AI-powered adaptive learning",
    "Offline-ready curriculum", 
    "Cultural immersion activities",
    "Progress tracking and analytics",
    "Multi-age learning paths",
    "Standards-aligned curriculum",
    "Parent dashboard and insights",
    "Community features for families"
  ]
});

export const createEducationalOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Nomad Nurture Academy", 
  "alternateName": "NNA",
  "url": "https://nomadnurture.app",
  "description": "Revolutionary worldschooling platform providing AI-powered education for children aged 2-12, designed specifically for traveling families and nomad lifestyles.",
  "educationalCredentialAwarded": "Learning Portfolio and Progress Certificates",
  "hasEducationalUse": [
    "Primary Education",
    "Elementary Education", 
    "Homeschooling",
    "Worldschooling",
    "Travel Education"
  ],
  "audience": {
    "@type": "EducationalAudience",
    "audienceType": "student",
    "educationalRole": "student"
  },
  "teaches": [
    "Mathematics",
    "Science", 
    "Language Arts",
    "Social Studies",
    "Cultural Studies",
    "Geography",
    "Environmental Science",
    "Critical Thinking"
  ]
});