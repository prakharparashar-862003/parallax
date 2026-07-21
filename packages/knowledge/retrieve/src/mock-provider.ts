// Mock Data Provider — realistic sample corpus for demo industries.
// Category: Knowledge Infrastructure (retrieve sub-module)
// Responsibility: Return pre-built CuratedKnowledgeCorpus data for
// development and testing. Same interface as the real fetcher,
// completely separate implementation, toggled by config.
//
// Add new demo industries by adding entries to DEMO_CORPORA.

import type {
  CuratedKnowledgeCorpus,
  KnowledgeSource,
  KnowledgeDocument,
} from "@parallax/shared";

// ── Demo: Restaurant SaaS ───────────────────────────────────

const restaurantSaaS: CuratedKnowledgeCorpus = {
  query_id: "demo-restaurant-saas",
  fetched_at: new Date().toISOString(),
  industry: "Restaurant SaaS",
  sources: [
    // Source 1: Web Search
    {
      source_id: "web_search",
      source_type: "search_api",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "The restaurant technology market was valued at approximately $15.3 billion in 2023 and is projected to reach $32.7 billion by 2030, growing at a CAGR of 11.5%. Key segments include point-of-sale systems, online ordering platforms, inventory management, labor scheduling, and customer engagement tools. The shift toward cloud-based solutions has accelerated adoption among small and mid-sized restaurants that previously relied on manual processes or legacy on-premise systems.",
          title: "Restaurant Technology Market Size & Growth Report 2024",
          url: "https://example.com/restaurant-tech-market-2024",
          publication_date: "2024-03-15",
          relevance_score: 0.95,
        },
        {
          content:
            "Toast Inc., the restaurant POS and management platform, reported $3.9 billion in annualized payment volume in Q4 2023, serving over 100,000 restaurant locations. Competitors include Square for Restaurants, Lightspeed, SpotOn, and Clover. The market remains fragmented with the top 5 players holding less than 30% combined market share, indicating significant room for new entrants and specialized vertical solutions.",
          title: "Restaurant POS Competitive Landscape 2024",
          url: "https://example.com/restaurant-pos-landscape",
          publication_date: "2024-02-28",
          relevance_score: 0.92,
        },
        {
          content:
            "Restaurant profit margins average 3-6% for full-service and 6-9% for quick-service restaurants. Food costs represent 28-35% of revenue, labor 25-35%, and occupancy 5-10%. Technology that reduces food waste by even 2% can increase net margins by 15-20%. Restaurants lose an estimated $162 billion annually to food waste globally, with 40% occurring at the preparation stage due to poor inventory management.",
          title: "Restaurant Economics: Margins, Costs, and Technology ROI",
          url: "https://example.com/restaurant-economics",
          publication_date: "2024-01-10",
          relevance_score: 0.88,
        },
        {
          content:
            "Third-party delivery platforms (DoorDash, Uber Eats, Grubhub) charge restaurants commission fees of 15-30% per order, eating into already thin margins. Direct online ordering solutions are growing at 20%+ annually as restaurants seek to reduce dependency on aggregators. QR code menus and tableside ordering tablets have seen 300% adoption growth since 2020.",
          title: "Restaurant Delivery and Direct Ordering Trends",
          url: "https://example.com/restaurant-delivery-trends",
          publication_date: "2024-04-02",
          relevance_score: 0.85,
        },
      ],
    },
    // Source 2: Wikipedia
    {
      source_id: "wikipedia",
      source_type: "public_dataset",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Restaurant management software encompasses point-of-sale (POS) systems, kitchen display systems (KDS), inventory management, employee scheduling, payroll, customer relationship management (CRM), and reservation management. The category emerged from standalone cash registers in the 1980s and has evolved into integrated cloud platforms. Modern systems incorporate AI for demand forecasting, dynamic pricing, and personalized marketing.",
          title: "Restaurant Management Software - Wikipedia",
          url: "https://en.wikipedia.org/wiki/Restaurant_management_software",
          publication_date: "2024-06-01",
          relevance_score: 0.90,
        },
      ],
    },
    // Source 3: Crunchbase
    {
      source_id: "crunchbase",
      source_type: "structured_db",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Venture capital investment in restaurant technology startups totaled $5.2 billion in 2023 across 340 deals. Notable funding rounds include: Toast ($870M total raised, IPO 2021), SpotOn ($900M), Olo ($330M, IPO 2021), Lunchbox ($100M Series B), and MarginEdge ($45M Series C). Early-stage investment focuses on AI-powered kitchen operations, dynamic pricing engines, and sustainability tracking platforms.",
          title: "Restaurant Tech Startup Funding Landscape",
          url: "https://example.com/restaurant-tech-funding",
          publication_date: "2024-03-01",
          relevance_score: 0.93,
        },
        {
          content:
            "Key acquirers in the restaurant tech space include Block (Square), Shift4, PAR Technology, and Oracle/Micros. M&A activity reached $4.1 billion in 2023, driven by consolidation in the POS market and demand for integrated platforms. Niche solutions in inventory management and labor optimization remain underserved by large platforms, creating opportunities for specialized startups.",
          title: "Restaurant Tech M&A Activity Report",
          url: "https://example.com/restaurant-tech-ma",
          publication_date: "2024-02-15",
          relevance_score: 0.87,
        },
      ],
    },
    // Source 4: Government (data.gov)
    {
      source_id: "data_gov",
      source_type: "government",
      reliability_tier: 1,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "According to the U.S. Bureau of Labor Statistics, the food services and drinking places industry employed 12.3 million workers in 2023, with a projected growth of 8% through 2032. The industry has the highest turnover rate of any sector at 73% annually. Average hourly earnings for non-supervisory restaurant workers were $15.87 in 2023, below the overall private sector average of $29.96. These labor dynamics create demand for scheduling optimization, retention analytics, and automated workforce management tools.",
          title: "BLS Food Services Industry Employment Statistics",
          url: "https://data.gov/food-services-employment-2023",
          publication_date: "2024-01-15",
          relevance_score: 0.82,
        },
      ],
    },
    // Source 5: News API
    {
      source_id: "news_api",
      source_type: "search_api",
      reliability_tier: 3,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Restaurant SaaS companies are increasingly incorporating AI features: automated inventory ordering based on historical sales and weather patterns, dynamic menu pricing that adjusts to demand, and computer vision systems that monitor food preparation for consistency and waste reduction. Voice AI for drive-through ordering has been deployed by major QSR chains including McDonald's (via acquisition of Apprente) and Checkers/Rally's (via Presto).",
          title: "AI-Powered Restaurant Operations: The Next Frontier",
          url: "https://example.com/ai-restaurant-ops-2024",
          publication_date: "2024-05-20",
          relevance_score: 0.91,
        },
        {
          content:
            "Regulatory changes affecting restaurant technology include California's FAST Recovery Act establishing a fast food council with authority to set wages, and New York City's permanent outdoor dining program requiring digital permit management. PCI DSS 4.0 compliance deadlines in 2025 are driving POS system upgrades across the industry.",
          title: "Regulatory Impact on Restaurant Technology",
          url: "https://example.com/restaurant-tech-regulation",
          publication_date: "2024-04-18",
          relevance_score: 0.78,
        },
      ],
    },
  ],
};

// ── Demo: Climate Tech ──────────────────────────────────────

const climateTech: CuratedKnowledgeCorpus = {
  query_id: "demo-climate-tech",
  fetched_at: new Date().toISOString(),
  industry: "Climate Tech",
  sources: [
    // Source 1: Web Search
    {
      source_id: "web_search",
      source_type: "search_api",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Global climate tech investment reached $51 billion in 2023, with the energy sector receiving 48% of funding, transportation 28%, and carbon/capture removal 8%. Despite an overall VC downturn, climate tech maintained relative resilience due to policy tailwinds from the Inflation Reduction Act (IRA) in the US and the EU Green Deal. The IRA alone authorizes $369 billion in climate and energy spending over a decade.",
          title: "Climate Tech Investment Report 2024",
          url: "https://example.com/climate-tech-investment-2024",
          publication_date: "2024-02-10",
          relevance_score: 0.96,
        },
        {
          content:
            "Key climate tech subsectors experiencing rapid growth: (1) Carbon accounting and ESG reporting software — projected $14B market by 2027, driven by SEC climate disclosure rules; (2) Alternative proteins — $26B market by 2028; (3) EV charging infrastructure — $120B market by 2030; (4) Green hydrogen — $90B market by 2030; (5) Building decarbonization — $37B market by 2027.",
          title: "Climate Tech Subsector Analysis: Growth Markets",
          url: "https://example.com/climate-subsectors-2024",
          publication_date: "2024-03-22",
          relevance_score: 0.94,
        },
        {
          content:
            "Corporate net-zero commitments now cover 92% of global GDP and 88% of emissions, creating sustained demand for carbon measurement, reduction, and offset solutions. However, only 13% of companies have detailed transition plans, revealing a massive gap between commitments and execution capabilities — a core opportunity for climate tech startups providing tools and infrastructure.",
          title: "Corporate Climate Commitments vs. Execution Gap",
          url: "https://example.com/climate-commitment-gap",
          publication_date: "2024-04-05",
          relevance_score: 0.89,
        },
        {
          content:
            "The voluntary carbon market grew to $2 billion in 2023 but faces credibility challenges after investigations revealed that over 90% of rainforest offset credits from leading certifier Verra were 'phantom credits' that did not represent real emissions reductions. This crisis is driving demand for higher-integrity carbon removal credits and MRV (monitoring, reporting, verification) technology.",
          title: "Carbon Markets: Crisis and Opportunity",
          url: "https://example.com/carbon-market-crisis-2024",
          publication_date: "2024-01-25",
          relevance_score: 0.87,
        },
      ],
    },
    // Source 2: Wikipedia
    {
      source_id: "wikipedia",
      source_type: "public_dataset",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Climate technology, commonly referred to as climate tech, encompasses technologies focused on reducing greenhouse gas emissions or addressing the impacts of global warming. Categories include renewable energy generation and storage, energy efficiency, low-carbon transportation, sustainable agriculture and food systems, carbon capture and storage, climate monitoring and adaptation, and circular economy solutions. The term gained prominence in investment communities around 2020 as venture capital funding for climate solutions increased dramatically.",
          title: "Climate Technology - Wikipedia",
          url: "https://en.wikipedia.org/wiki/Climate_technology",
          publication_date: "2024-05-15",
          relevance_score: 0.92,
        },
      ],
    },
    // Source 3: Crunchbase
    {
      source_id: "crunchbase",
      source_type: "structured_db",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "Climate tech unicorns as of 2024 include: Northvolt ($12B valuation, battery manufacturing), Commonwealth Fusion Systems ($8B, fusion energy), Redwood Materials ($5B, battery recycling), Watershed ($1.8B, carbon accounting), Climeworks ($1.6B, direct air capture), and Form Energy ($1.5B, long-duration energy storage). The number of climate tech unicorns has tripled since 2021.",
          title: "Climate Tech Unicorns and Rising Stars",
          url: "https://example.com/climate-tech-unicorns",
          publication_date: "2024-03-10",
          relevance_score: 0.91,
        },
        {
          content:
            "Seed and Series A climate tech deal activity remained robust in 2023 with over 1,200 early-stage rounds. Hot areas for early-stage investment include: industrial decarbonization software, climate risk analytics for insurers and asset managers, biodiversity monitoring, and fusion energy. Climate fintech (green banking, carbon credit trading platforms) is an emerging category with 85% year-over-year deal growth.",
          title: "Early-Stage Climate Tech Deal Trends",
          url: "https://example.com/climate-early-stage-2024",
          publication_date: "2024-02-28",
          relevance_score: 0.88,
        },
      ],
    },
    // Source 4: Government (SEC EDGAR)
    {
      source_id: "sec_edgar",
      source_type: "government",
      reliability_tier: 1,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "The SEC's final climate disclosure rule (March 2024) requires public companies to disclose Scope 1 and Scope 2 greenhouse gas emissions, climate-related risks material to their business, and expenditures related to severe weather events. The rule phases in starting fiscal year 2025 for large accelerated filers. This creates a significant compliance burden and a corresponding market for climate data management, auditing, and reporting software.",
          title: "SEC Climate Disclosure Final Rule Summary",
          url: "https://www.sec.gov/climate-disclosure-rule-2024",
          publication_date: "2024-03-06",
          relevance_score: 0.93,
        },
      ],
    },
    // Source 5: Academic (OpenAlex)
    {
      source_id: "openalex",
      source_type: "academic",
      reliability_tier: 2,
      fetched_at: new Date().toISOString(),
      documents: [
        {
          content:
            "A meta-analysis of 150 climate tech startups found that the primary barriers to scale are not technological but commercial: customer education (cited by 68% of founders), long enterprise sales cycles (54%), regulatory uncertainty (47%), and difficulty accessing project finance for capital-intensive hardware solutions (41%). Software-only climate tech startups scaled 3x faster than hardware startups in the study period.",
          title: "Scaling Climate Tech: Barriers and Enablers — Meta-Analysis",
          url: "https://example.com/climate-tech-scaling-research",
          publication_date: "2024-01-08",
          relevance_score: 0.85,
        },
        {
          content:
            "Research on effective carbon pricing finds that a global price of $50-100 per ton of CO2 by 2030 is needed to meet Paris Agreement targets. Current average global carbon price is approximately $6/tCO2. The EU ETS reached €100/tCO2 in 2023, while the US lacks a national carbon price. Carbon pricing expansion would be the single largest demand driver for climate tech across all sectors.",
          title: "Carbon Pricing Economics and Climate Tech Demand",
          url: "https://example.com/carbon-pricing-climate-tech",
          publication_date: "2023-12-15",
          relevance_score: 0.83,
        },
      ],
    },
  ],
};

// ── Unique ID Counter ──────────────────────────────────────

let _idCounter = 0;

function uniqueId(industryName: string): string {
  _idCounter++;
  return `mock-${industryName.replace(/\s+/g, "-")}-${_idCounter}-${Date.now()}`;
}

// ── Demo Corpora Index ──────────────────────────────────────

/**
 * Demo corpora mapped by lowercase industry name for easy lookup.
 * Add new demo industries here to expand the mock provider.
 */
const DEMO_CORPORA: Record<string, CuratedKnowledgeCorpus> = {
  "restaurant saas": restaurantSaaS,
  "restaurant software": restaurantSaaS,
  "restaurant tech": restaurantSaaS,
  "restaurant technology": restaurantSaaS,
  "climate tech": climateTech,
  "climate technology": climateTech,
  "clean tech": climateTech,
  "cleantech": climateTech,
  "green tech": climateTech,
};

/**
 * Mock data provider — returns a pre-built corpus for known demo industries,
 * or throws to simulate a source being unavailable.
 */
export async function fetchMockCorpus(
  industryName: string
): Promise<CuratedKnowledgeCorpus> {
  // Normalize the industry name for lookup
  const normalized = industryName.toLowerCase().trim();

  // Direct match first
  if (DEMO_CORPORA[normalized]) {
    // Return a fresh copy with updated timestamp
    const corpus = structuredClone(DEMO_CORPORA[normalized]);
    corpus.fetched_at = new Date().toISOString();
    corpus.query_id = uniqueId(normalized);
    // Update all source fetched_at timestamps
    for (const source of corpus.sources) {
      source.fetched_at = new Date().toISOString();
    }
    return corpus;
  }

  // Fuzzy: check if any known key is a substring of the query or vice versa
  for (const [key, corpus] of Object.entries(DEMO_CORPORA)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      const result = structuredClone(corpus);
      result.fetched_at = new Date().toISOString();
      result.query_id = uniqueId(normalized);
      for (const source of result.sources) {
        source.fetched_at = new Date().toISOString();
      }
      return result;
    }
  }

  throw new Error(
    `No mock data available for industry "${industryName}". ` +
      `Available demo industries: ${Object.keys(DEMO_CORPORA).join(", ")}`
  );
}

/**
 * Check whether the mock provider has data for a given industry.
 */
export function hasMockData(industryName: string): boolean {
  const normalized = industryName.toLowerCase().trim();
  if (DEMO_CORPORA[normalized]) return true;
  for (const key of Object.keys(DEMO_CORPORA)) {
    if (normalized.includes(key) || key.includes(normalized)) return true;
  }
  return false;
}

export type { CuratedKnowledgeCorpus, KnowledgeSource, KnowledgeDocument };
