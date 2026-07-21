// LLM Abstraction — shared by all reasoning components.
// Provides a uniform interface for invoking LLM analysis.
// Supports mock mode that returns realistic structured data for
// demo and testing without hitting a real LLM API.
//
// Category: Cross-cutting infrastructure

import type { CuratedKnowledgeCorpus } from "./types";

// ── Configuration ───────────────────────────────────────────────

export interface LLMConfig {
  /** When true, returns pre-crafted mock responses instead of calling an LLM. */
  useMock: boolean;
}

const DEFAULT_CONFIG: LLMConfig = {
  useMock: true,
};

let activeConfig: LLMConfig = { ...DEFAULT_CONFIG };

/**
 * Configure the shared LLM module. Call once at startup.
 * In mock mode (default), analyzeWithLLM returns realistic structured
 * JSON based on the industry name extracted from the corpus.
 */
export function configureLLM(config: Partial<LLMConfig>): void {
  activeConfig = { ...activeConfig, ...config };
}

/**
 * Get the current LLM configuration. Useful for components that
 * need to adjust behavior based on mock vs. real mode.
 */
export function getLLMConfig(): Readonly<LLMConfig> {
  return activeConfig;
}

// ── Industry Detection ──────────────────────────────────────────

/**
 * Extract the normalized industry name from a corpus.
 * Used by mock mode to select the correct canned response.
 */
function detectIndustry(corpus: CuratedKnowledgeCorpus): string {
  return corpus.industry.toLowerCase().trim();
}

function isRestaurantSaaS(industry: string): boolean {
  return (
    industry.includes("restaurant") &&
    (industry.includes("saas") ||
      industry.includes("software") ||
      industry.includes("tech") ||
      industry.includes("technology"))
  );
}

function isClimateTech(industry: string): boolean {
  return (
    industry.includes("climate") ||
    industry.includes("clean tech") ||
    industry.includes("cleantech") ||
    industry.includes("green tech")
  );
}

// ── Mock Response Factories ─────────────────────────────────────

// Each factory receives the industry name (from corpus) and the component
// name (for logging/debugging), and returns a realistic JSON string.

// ── Landscape mock responses

function mockLandscapeRestaurantSaaS(): string {
  return JSON.stringify({
    description:
      "Restaurant SaaS is the market for cloud-based software platforms that digitize and automate restaurant operations, including point-of-sale (POS), online ordering, reservation management, inventory, labor scheduling, kitchen display systems, and customer engagement. The industry serves restaurants of all sizes — from independent single-location operators to large enterprise chains — with the core value proposition of reducing operational complexity, improving margins, and enabling data-driven decisions in a historically low-technology sector.",
    mechanics:
      "Restaurant SaaS platforms operate on a subscription-plus-transaction model. The core POS system processes payments and captures transaction data. Integrated modules (online ordering, reservations, inventory, labor) feed into a central data layer. Restaurants typically subscribe to a base platform ($69-$399/month per terminal) plus add-on modules and per-transaction fees (0.1-0.3% for payment processing on top of interchange). Cloud delivery enables real-time menu updates, multi-location management, and remote access to business analytics. APIs connect to third-party delivery aggregators (DoorDash, Uber Eats), accounting software, and supplier marketplaces.",
    business_models: [
      "SaaS subscription — monthly per-terminal or per-location fee for core platform access (e.g., Toast: $69-$249/month/terminal)",
      "Payment processing take-rate — percentage of transaction volume processed through integrated payments (typically 0.1-0.3% on top of interchange; payment processing is the primary profit driver for POS companies)",
      "Add-on module SaaS — additional monthly fees for inventory, loyalty, scheduling, delivery management (e.g., $50-$150/month per module)",
      "Hardware sales/leasing — one-time or financed sale of terminals, tablets, KDS screens, printers",
      "Marketplace/lead generation — connecting restaurants to suppliers or diners, taking a commission (e.g., reservation platforms)",
      "Data/analytics upsell — premium reporting, benchmarking, AI-powered demand forecasting as tiered add-ons",
    ],
    key_metrics: [
      {
        metric: "Average Revenue Per User (ARPU)",
        typical_range: "$100-$400/month per location",
        source: "Restaurant Technology Market Size & Growth Report 2024",
      },
      {
        metric: "Payment processing take-rate",
        typical_range: "0.1-0.3% above interchange",
        source: "Restaurant POS Competitive Landscape 2024",
      },
      {
        metric: "Restaurant profit margins (full-service)",
        typical_range: "3-6% of revenue",
        source: "Restaurant Economics: Margins, Costs, and Technology ROI",
      },
      {
        metric: "Restaurant profit margins (quick-service)",
        typical_range: "6-9% of revenue",
        source: "Restaurant Economics: Margins, Costs, and Technology ROI",
      },
      {
        metric: "Industry annual turnover rate",
        typical_range: "73%",
        source: "BLS Food Services Industry Employment Statistics",
      },
      {
        metric: "Third-party delivery commission fees",
        typical_range: "15-30% per order",
        source: "Restaurant Delivery and Direct Ordering Trends",
      },
      {
        metric: "Total addressable restaurant locations (US)",
        typical_range: "~1 million",
        source: "BLS Food Services Industry Employment Statistics",
      },
    ],
    lifecycle_stage: "growing",
    history:
      "The restaurant technology market evolved from standalone electronic cash registers (1980s) to on-premise POS systems (Micros, Aloha — 1990s-2000s) to cloud-native platforms beginning around 2013 with the founding of Toast. The 2020 pandemic was a catalyst: QR code menus, contactless payments, and direct online ordering went from nice-to-have to essential overnight. By 2024, cloud POS penetration exceeded 60% of US restaurants, up from 25% in 2019. The market has since entered a consolidation phase, with major POS players acquiring adjacent software modules to build integrated platforms, while niche vertical solutions continue to emerge in inventory management and labor optimization.",
    regulatory_environment:
      "PCI DSS 4.0 compliance (effective 2025) requires POS system upgrades for payment security. California's FAST Recovery Act created a fast food council with wage-setting authority, increasing demand for labor cost management tools. Local regulations on third-party delivery commission caps (e.g., San Francisco's 15% cap) shift dynamics toward direct ordering solutions. Tip pooling and wage-and-hour regulations vary by state, driving demand for compliant labor scheduling and payroll integration. Food safety labeling (e.g., FDA menu labeling rules) requires digital menu management capabilities.",
  });
}

function mockLandscapeClimateTech(): string {
  return JSON.stringify({
    description:
      "Climate Tech encompasses the broad range of technologies and services dedicated to reducing greenhouse gas emissions, removing carbon from the atmosphere, and adapting to the impacts of climate change. The sector spans renewable energy generation and storage, low-carbon transportation, sustainable agriculture, carbon capture and removal, climate monitoring and analytics, green finance, and industrial decarbonization. Climate Tech is distinct from traditional 'cleantech' (2006-2011 era) in its emphasis on measurable climate impact, software-enabled solutions, and capital-efficient scaling models alongside capital-intensive hardware.",
    mechanics:
      "Climate Tech operates at the intersection of policy, technology, and capital markets. The sector is primarily demand-driven by three forces: (1) regulatory mandates (SEC climate disclosure, EU taxonomy, carbon pricing mechanisms), (2) corporate net-zero commitments covering 92% of global GDP, and (3) consumer/investor pressure for sustainable products and portfolios. Companies monetize through direct technology sales (solar panels, batteries, EVs), software subscriptions (carbon accounting platforms, grid management), project finance (carbon removal offtakes, renewable energy PPAs), and financial products (carbon credits, green bonds, climate insurance). Government incentives — notably the US Inflation Reduction Act ($369B) and EU Green Deal — serve as demand accelerators but not primary revenue sources for most companies.",
    business_models: [
      "Hardware sales + service — manufacturing and selling physical climate solutions (solar panels, batteries, heat pumps, EV chargers)",
      "SaaS subscription — software platforms for carbon accounting, ESG reporting, energy management, climate risk analytics; typical ranges $10K-$500K/year depending on enterprise scale",
      "Project finance / offtake agreements — long-term contracts to purchase carbon removal credits or renewable energy at fixed prices (e.g., Frontier Climate's $1B advanced market commitment)",
      "Carbon credit brokerage/marketplace — platforms connecting credit buyers with verified project developers, taking 10-20% transaction fees",
      "Infrastructure-as-a-service — owning and operating charging networks, grid storage, or carbon capture facilities, selling the output as a service",
      "Data and analytics licensing — selling climate risk datasets and models to insurers, asset managers, and real estate firms",
    ],
    key_metrics: [
      {
        metric: "Global climate tech investment (2023)",
        typical_range: "$51 billion",
        source: "Climate Tech Investment Report 2024",
      },
      {
        metric: "IRA authorized climate spending",
        typical_range: "$369 billion over 10 years",
        source: "Climate Tech Investment Report 2024",
      },
      {
        metric: "Global average carbon price",
        typical_range: "~$6/tCO2 (vs. $50-100/tCO2 target)",
        source: "Carbon Pricing Economics and Climate Tech Demand",
      },
      {
        metric: "Carbon accounting software market (projected 2027)",
        typical_range: "$14 billion",
        source: "Climate Tech Subsector Analysis: Growth Markets",
      },
      {
        metric: "EV charging infrastructure market (projected 2030)",
        typical_range: "$120 billion",
        source: "Climate Tech Subsector Analysis: Growth Markets",
      },
      {
        metric: "Voluntary carbon market size (2023)",
        typical_range: "$2 billion",
        source: "Carbon Markets: Crisis and Opportunity",
      },
      {
        metric: "Corporate net-zero coverage",
        typical_range: "92% of global GDP / 88% of emissions",
        source: "Corporate Climate Commitments vs. Execution Gap",
      },
    ],
    lifecycle_stage: "growing",
    history:
      "Climate Tech traces its roots to the 'cleantech' investment wave of 2006-2011, which saw $25B in VC deployed but famously underperformed due to capital-intensive hardware bets that couldn't scale fast enough. The term 'Climate Tech' emerged around 2020, signaling a shift in strategy: software-first solutions, capital-light business models, and leveraging policy tailwinds rather than fighting incumbent energy economics. The 2022 Inflation Reduction Act was the single largest climate policy in US history and catalyzed a new wave of investment. The sector now spans from deep-tech hardware (fusion, direct air capture) to pure software (carbon accounting, climate fintech), with software companies scaling 3x faster than hardware peers.",
    regulatory_environment:
      "The SEC's March 2024 climate disclosure rule requires Scope 1 and 2 GHG emissions reporting for public companies, phased in starting FY2025 for large accelerated filers. The EU's Corporate Sustainability Reporting Directive (CSRD) imposes even broader requirements affecting ~50,000 companies. The EU Carbon Border Adjustment Mechanism (CBAM) will price carbon on imports starting 2026, affecting global supply chains. Carbon credit market integrity reforms are underway following Verra's credibility crisis. The US IRA provides production tax credits (PTC) and investment tax credits (ITC) for clean energy, hydrogen, carbon capture, and advanced manufacturing. State-level renewable portfolio standards and building decarbonization mandates create fragmented but growing compliance markets.",
  });
}

// ── Cast mock responses

function mockCastRestaurantSaaS(): string {
  return JSON.stringify({
    suppliers: [
      {
        name: "Payment processors (Stripe, Adyen, Worldpay)",
        role: "Underlying payment rails and merchant acquiring infrastructure",
        concentration: "moderate",
        bargaining_power: "medium",
      },
      {
        name: "Hardware manufacturers (Epson, Star Micronics, Samsung tablets)",
        role: "POS terminals, kitchen printers, customer-facing displays, tablets",
        concentration: "moderate",
        bargaining_power: "low",
      },
      {
        name: "Cloud infrastructure (AWS, Google Cloud, Azure)",
        role: "Hosting and compute for cloud-native restaurant platforms",
        concentration: "concentrated",
        bargaining_power: "medium",
      },
      {
        name: "Third-party delivery aggregators (DoorDash, Uber Eats, Grubhub)",
        role: "Delivery logistics and customer acquisition — also partially competitors",
        concentration: "concentrated",
        bargaining_power: "high",
      },
      {
        name: "Food distributors (Sysco, US Foods)",
        role: "Supply chain data integrations for inventory management features",
        concentration: "concentrated",
        bargaining_power: "medium",
      },
    ],
    buyers: [
      {
        segment: "Independent restaurants (single location)",
        characteristics:
          "Price-sensitive, low technical sophistication, high churn risk, largest segment by count (~60% of US restaurants), value simplicity and ease-of-use over feature depth",
        concentration: "fragmented",
      },
      {
        segment: "Small chains (2-10 locations)",
        characteristics:
          "Need multi-location management, centralized reporting, consistent menu management; still cost-conscious but willing to invest in operations improvement",
        concentration: "fragmented",
      },
      {
        segment: "Enterprise chains (10+ locations, up to thousands)",
        characteristics:
          "Demand extensive customization, dedicated support, enterprise SLAs, integration with existing systems; long sales cycles (6-18 months), high ACV but demanding procurement process",
        concentration: "moderate",
      },
      {
        segment: "Franchises",
        characteristics:
          "Franchisor often mandates technology stack; franchisees have limited choice; unique tension between corporate control and franchisee autonomy",
        concentration: "moderate",
      },
    ],
    competitors: [
      {
        name: "Toast",
        type: "incumbent",
        market_position: "Market leader with ~100K+ locations, $3.9B annualized payment volume; strongest in mid-market and upmarket restaurants",
      },
      {
        name: "Square for Restaurants (Block)",
        type: "incumbent",
        market_position: "Strong in SMB/counter-service; differentiates on simplicity and integration with broader Square ecosystem",
      },
      {
        name: "Lightspeed",
        type: "incumbent",
        market_position: "Strong presence in full-service and hospitality; publicly traded, acquiring smaller players for consolidation",
      },
      {
        name: "SpotOn",
        type: "challenger",
        market_position: "Fast-growing with $900M+ raised; competing aggressively on price and features for mid-market restaurants",
      },
      {
        name: "Clover (Fiserv)",
        type: "incumbent",
        market_position: "Legacy player with large installed base via reseller channel; transitioning to cloud",
      },
      {
        name: "MarginEdge",
        type: "niche",
        market_position: "Focused on restaurant invoice processing and inventory management; $45M Series C",
      },
      {
        name: "7shifts",
        type: "niche",
        market_position: "Specialized restaurant labor scheduling platform; integrates with most POS systems",
      },
    ],
    complements: [
      {
        name: "Accounting software (QuickBooks, Xero, Restaurant365)",
        relationship:
          "Restaurant SaaS platforms integrate with accounting systems to sync sales, tips, and payroll data; strong integration is a buying criterion",
      },
      {
        name: "Online reservation platforms (OpenTable, Resy, Tock)",
        relationship:
          "Reservation systems feed into POS for table management and guest profiles; often bundled or tightly integrated",
      },
      {
        name: "Loyalty and marketing platforms (Thanx, Punchh, Fishbowl)",
        relationship:
          "Customer engagement tools that consume POS transaction data for personalized marketing; increase the value of the POS data asset",
      },
      {
        name: "Food delivery marketplaces (DoorDash, Uber Eats)",
        relationship:
          "Paradoxical complement-competitors: they generate order volume but compete for the customer relationship and margin; direct ordering features attempt to reduce dependency",
      },
    ],
    new_entrants: [
      {
        name: "AI-native restaurant platforms",
        threat_level: "medium",
        barriers: [
          "High switching costs for incumbent POS — replacing a POS is operationally disruptive",
          "Payment processing is a moat — integrated payments require processor relationships and compliance",
          "Established brands have strong referral networks and partner ecosystems",
          "Hardware logistics and support infrastructure are capital-intensive to build",
        ],
      },
      {
        name: "Vertical-specific solutions (e.g., pizza-only, coffee-only POS)",
        threat_level: "low",
        barriers: [
          "Niche players can win vertical slices but struggle to expand beyond their specialty",
          "Limited TAM per vertical; many verticals are economically marginal for VC-backed companies",
        ],
      },
    ],
    substitutes: [
      {
        name: "Legacy on-premise POS (Micros/Oracle, Aloha/NCR)",
        source_industry: "Legacy POS hardware",
        threat_level: "low",
      },
      {
        name: "Manual processes (paper tickets, spreadsheets, phone orders)",
        source_industry: "Pre-digital restaurant operations",
        threat_level: "low",
      },
      {
        name: "Direct online ordering + standalone payment terminal (bypassing integrated POS)",
        source_industry: "E-commerce / fintech",
        threat_level: "medium",
      },
      {
        name: "All-in-one delivery-only ghost kitchen platforms",
        source_industry: "Ghost kitchen / virtual restaurant operations",
        threat_level: "low",
      },
    ],
  });
}

function mockCastClimateTech(): string {
  return JSON.stringify({
    suppliers: [
      {
        name: "Rare earth mineral suppliers (China-dominant — lithium, cobalt, nickel, rare earths)",
        role: "Critical raw materials for batteries, solar panels, wind turbines, and electric motors",
        concentration: "concentrated",
        bargaining_power: "high",
      },
      {
        name: "Semiconductor manufacturers (TSMC, Intel, Infineon)",
        role: "Chips for power electronics, EV powertrains, smart grid equipment, sensors",
        concentration: "concentrated",
        bargaining_power: "high",
      },
      {
        name: "Industrial equipment manufacturers (Siemens, ABB, GE)",
        role: "Manufacturing equipment for solar panel production, wind turbine assembly, battery gigafactories",
        concentration: "concentrated",
        bargaining_power: "medium",
      },
      {
        name: "Engineering and construction firms",
        role: "EPC (engineering, procurement, construction) services for renewable energy projects, carbon capture facilities, and grid infrastructure",
        concentration: "fragmented",
        bargaining_power: "medium",
      },
      {
        name: "Data providers (satellite imagery, weather data, utility data)",
        role: "Raw data inputs for climate risk analytics, carbon accounting, and grid management software",
        concentration: "moderate",
        bargaining_power: "low",
      },
    ],
    buyers: [
      {
        segment: "Enterprise corporations (Fortune 500, Global 2000)",
        characteristics:
          "Driven by regulatory compliance (SEC, CSRD) and stakeholder pressure; purchase carbon accounting software, renewable energy PPAs, carbon removal credits; long procurement cycles but high ACV; 92% have net-zero pledges but only 13% have detailed plans",
        concentration: "moderate",
      },
      {
        segment: "Utilities and energy companies",
        characteristics:
          "Major purchasers of grid management software, renewable generation assets, and energy storage; heavily regulated, slow-moving, but massive capital budgets; transitioning from centralized fossil generation to distributed renewables",
        concentration: "concentrated",
      },
      {
        segment: "Financial institutions (banks, insurers, asset managers)",
        characteristics:
          "Emerging buyer segment for climate risk analytics, carbon credit trading platforms, and green bond verification; motivated by both regulatory pressure (ECB climate stress tests) and commercial opportunity (ESG AUM now $30T+)",
        concentration: "concentrated",
      },
      {
        segment: "Governments and municipalities",
        characteristics:
          "Procure EV charging infrastructure, building decarbonization retrofits, public transit electrification, and climate adaptation solutions; funding from IRA and Infrastructure Bill; slow procurement but large-scale contracts",
        concentration: "fragmented",
      },
    ],
    competitors: [
      {
        name: "Watershed",
        type: "challenger",
        market_position: "Carbon accounting platform; $1.8B valuation; serves enterprise clients like Shopify, Stripe, and Walmart",
      },
      {
        name: "Persefoni",
        type: "challenger",
        market_position: "Climate management and accounting platform; strong in financial services vertical; backed by Prelude Ventures",
      },
      {
        name: "Salesforce Net Zero Cloud",
        type: "incumbent",
        market_position: "Enterprise incumbent leveraging existing CRM footprint for carbon accounting; benefits from existing relationships",
      },
      {
        name: "Climeworks",
        type: "challenger",
        market_position: "Direct air capture leader; $1.6B valuation; sells carbon removal credits to corporates; capital-intensive moat",
      },
      {
        name: "Northvolt",
        type: "challenger",
        market_position: "European battery manufacturing; $12B valuation; competes with Asian battery giants for EV and grid storage supply",
      },
      {
        name: "Patch",
        type: "niche",
        market_position: "Carbon credit marketplace API; enables any platform to embed carbon removal purchases; developer-first approach",
      },
      {
        name: "Sylvera",
        type: "niche",
        market_position: "Carbon credit ratings agency; provides independent quality assessment; addresses the Verra credibility gap",
      },
    ],
    complements: [
      {
        name: "EV manufacturers (Tesla, Ford, Rivian)",
        relationship:
          "EV adoption directly drives demand for charging infrastructure, battery recycling, and grid management solutions; creates the ecosystem climate tech software serves",
      },
      {
        name: "Renewable energy developers (NextEra, Ørsted, Enel)",
        relationship:
          "Generate the clean energy that enables electrification of transport, buildings, and industry; their projects create demand for software, monitoring, and financing platforms",
      },
      {
        name: "Consulting and advisory (McKinsey Sustainability, BCG Green, Deloitte)",
        relationship:
          "Often the first call for enterprise climate strategy; they specify software in RFP processes and can be channel partners for climate tech SaaS companies",
      },
    ],
    new_entrants: [
      {
        name: "AI-powered climate analytics startups",
        threat_level: "medium",
        barriers: [
          "Enterprise procurement cycles are long (12-18 months) and require established trust for sustainability data",
          "Regulatory expertise (SEC, CSRD, EU Taxonomy) is a moat — new entrants must build deep compliance knowledge",
          "Data moats: incumbents with existing ERP/CRM integrations have an advantage in automating data collection",
          "Carbon accounting standards are still evolving — first movers shaping standards gain structural advantages",
        ],
      },
      {
        name: "Climate fintech platforms (green banking, carbon credit tokenization)",
        threat_level: "medium",
        barriers: [
          "Financial regulation is complex and jurisdiction-specific",
          "Carbon credit market integrity issues create reputational risk for new entrants",
          "Established financial institutions are increasingly building in-house solutions",
        ],
      },
    ],
    substitutes: [
      {
        name: "In-house sustainability teams + spreadsheets",
        source_industry: "Internal corporate operations",
        threat_level: "medium",
      },
      {
        name: "Traditional energy management systems (Siemens, Schneider Electric, Johnson Controls)",
        source_industry: "Building management / industrial automation",
        threat_level: "medium",
      },
      {
        name: "General-purpose analytics platforms (Tableau, Power BI) repurposed for climate",
        source_industry: "Business intelligence software",
        threat_level: "low",
      },
      {
        name: "Offset-only approach (purchasing low-quality offsets without technology transition)",
        source_industry: "Legacy carbon offset markets",
        threat_level: "low",
      },
    ],
  });
}

// ── Flow mock responses

function mockFlowRestaurantSaaS(): string {
  return JSON.stringify({
    stages: [
      {
        stage: "Hardware & Infrastructure",
        description:
          "Manufacturing of POS terminals, kitchen displays, tablets, printers, and networking equipment. Cloud infrastructure provisioning (AWS/GCP/Azure) for platform hosting.",
        players: [
          "Hardware OEMs (Epson, Star Micronics, Samsung)",
          "Cloud providers (AWS, Google Cloud, Azure)",
          "Payment terminal manufacturers (Ingenico, Verifone)",
        ],
        value_add: "Physical and compute foundation for software delivery",
        margin_characteristics: "low",
        bottlenecks: [
          "Chip shortages can delay hardware availability",
          "Cloud costs scale linearly with transaction volume",
        ],
      },
      {
        stage: "Platform Development",
        description:
          "Design, build, and maintain the core SaaS platform: POS software, online ordering, reservation, inventory, labor, CRM, reporting, and API integrations.",
        players: [
          "Restaurant SaaS companies (Toast, Square, Lightspeed, SpotOn)",
          "Niche software vendors (MarginEdge, 7shifts)",
          "Open-source POS projects (limited traction)",
        ],
        value_add:
          "Core product — transforms restaurant operations from manual/analog to digital/data-driven",
        margin_characteristics: "high",
      },
      {
        stage: "Payment Processing",
        description:
          "Transaction processing through integrated payment rails. This is the primary profit center: SaaS companies earn a take-rate (0.1-0.3%) on top of interchange.",
        players: [
          "Payment processors (Stripe, Adyen, Worldpay, Fiserv)",
          "Card networks (Visa, Mastercard, Amex)",
          "POS companies with integrated payments (Toast, Square)",
        ],
        value_add: "Revenue collection; monetizes transaction volume",
        margin_characteristics: "high",
      },
      {
        stage: "Sales & Distribution",
        description:
          "Go-to-market through direct sales teams, reseller networks, partnerships with food distributors, and inbound digital marketing.",
        players: [
          "Internal sales teams",
          "Value-added resellers (VARs) and POS dealers",
          "Food distributor partnerships (Sysco, US Foods)",
          "Integration marketplaces (Toast Partner Ecosystem, Square App Marketplace)",
        ],
        value_add: "Customer acquisition and onboarding",
        margin_characteristics: "medium",
      },
      {
        stage: "Restaurant Operations (End User)",
        description:
          "The restaurant uses the SaaS platform to run daily operations: taking orders, processing payments, managing inventory, scheduling staff, engaging customers.",
        players: [
          "Independent restaurants",
          "Small chains (2-10 locations)",
          "Enterprise chains (10-10,000+ locations)",
          "Franchise operators",
        ],
        value_add:
          "Efficiency gains, margin improvement, customer experience enhancement",
        margin_characteristics: "low",
        bottlenecks: [
          "High staff turnover (73% annually) necessitates constant retraining",
          "Restaurant margins are inherently thin (3-9%), limiting willingness to pay for software",
        ],
      },
      {
        stage: "Data & Insights",
        description:
          "Aggregated and anonymized transaction data used for benchmarking, demand forecasting, menu optimization, and targeted marketing. An emerging high-margin layer.",
        players: [
          "POS companies monetizing data",
          "Third-party analytics platforms",
          "Food distributors using data for demand planning",
        ],
        value_add:
          "Turns operational data into strategic insights; enables dynamic pricing, waste reduction, labor optimization",
        margin_characteristics: "high",
        bottlenecks: [
          "Data ownership and privacy concerns",
          "Fragmentation across platforms limits dataset completeness",
        ],
      },
    ],
    value_concentration:
      "Value concentrates at two points: (1) Payment processing — the integrated payments take-rate is the dominant profit driver for POS companies, accounting for 60-80% of revenue at scale. (2) Platform Development — the core SaaS subscription provides recurring revenue at 70-80% gross margins. The end-user restaurant captures operational efficiency but at thin margins (3-9%). The newest high-margin concentration point is Data & Insights, where aggregated transaction data can be monetized at near-zero marginal cost.",
    key_dependencies: [
      "Payment network access — without integrated payment processing, the SaaS business model is economically unviable at scale",
      "Cloud infrastructure reliability — POS systems must function offline during internet outages",
      "Hardware supply chain — physical terminals are the delivery vehicle for software",
      "Integration breadth — platform value increases with each integrated third party (delivery, accounting, loyalty)",
      "Restaurant industry health — SaaS revenue is ultimately tied to restaurant revenue and survival rates",
    ],
    revenue_flows:
      "Money flows from restaurant operators (buyers) to SaaS platforms (subscription + transaction fees). SaaS platforms pay cloud providers for infrastructure (5-15% of revenue), payment processors for payment rails (interchange passes through; take-rate retained), and hardware OEMs for terminals (one-time, marked up). Third-party delivery aggregators extract 15-30% commission from restaurants directly — a parallel flow that competes with SaaS platforms for the restaurant's wallet. Data monetization creates a new flow: anonymized insights sold to food distributors, CPG companies, and investors.",
  });
}

function mockFlowClimateTech(): string {
  return JSON.stringify({
    stages: [
      {
        stage: "Raw Materials & Manufacturing",
        description:
          "Extraction and processing of critical minerals (lithium, cobalt, nickel, rare earths) and manufacturing of core components: solar cells, battery cells, wind turbine blades, semiconductors for power electronics.",
        players: [
          "Mining companies (Albemarle, SQM for lithium; Glencore for cobalt)",
          "Battery cell manufacturers (CATL, LG Energy, Northvolt)",
          "Solar panel manufacturers (Longi, Jinko, First Solar)",
          "Semiconductor fabs (TSMC, Infineon, Wolfspeed for SiC)",
        ],
        value_add:
          "Physical foundation for all climate hardware — the most capital-intensive stage",
        margin_characteristics: "low",
        bottlenecks: [
          "China controls 60%+ of rare earth processing and 70%+ of solar manufacturing",
          "Battery mineral supply may not meet 2030 demand projections",
          "Semiconductor fab construction takes 3-5 years from investment to production",
        ],
      },
      {
        stage: "Technology Development & IP",
        description:
          "R&D, prototyping, and commercialization of climate technologies. Software platform development (carbon accounting, grid management, climate risk analytics).",
        players: [
          "Climate tech startups and scale-ups",
          "Corporate R&D labs (Tesla, Siemens Energy, Shell New Energies)",
          "National labs and university research groups",
          "Software companies (Watershed, Persefoni, Sylvera)",
        ],
        value_add:
          "Innovation — creating new solutions that reduce emissions or remove carbon",
        margin_characteristics: "high",
        bottlenecks: [
          "Hardware scale-up is capital-intensive and slow; software scales faster",
          "Talent competition with big tech for AI/ML engineers",
        ],
      },
      {
        stage: "Project Development & Finance",
        description:
          "Structuring and financing large-scale deployment: renewable energy projects, carbon capture facilities, EV charging networks, building retrofits. Involves complex capital stacks (equity, debt, tax equity, government incentives).",
        players: [
          "Project developers (NextEra, Ørsted, Invenergy)",
          "Infrastructure funds (Brookfield, Macquarie, BlackRock)",
          "Development banks (World Bank, EIB, DFC)",
          "Tax equity investors",
        ],
        value_add:
          "Turns technology into deployed assets; financial engineering and risk allocation",
        margin_characteristics: "medium",
        bottlenecks: [
          "Project finance is slow and complex; permitting for large projects can take 3-7+ years",
          "Tax equity market is concentrated among ~20 large US banks and insurers",
          "Grid interconnection queues are 3-5+ years in most US regions",
        ],
      },
      {
        stage: "Deployment & Operations",
        description:
          "Construction, commissioning, and ongoing operation of climate assets: running solar farms, charging networks, carbon capture plants, and managing energy storage dispatch.",
        players: [
          "Asset operators (Constellation, AES, Enel Green Power)",
          "O&M service providers",
          "EV charging network operators (ChargePoint, EVgo, Tesla Supercharger)",
        ],
        value_add:
          "Reliable, efficient operation of climate infrastructure; recurring revenue from energy sales or service fees",
        margin_characteristics: "medium",
      },
      {
        stage: "Measurement, Reporting & Verification (MRV)",
        description:
          "Independent verification that climate solutions actually deliver claimed emissions reductions. Carbon credit certification, corporate GHG auditing, satellite-based emissions monitoring. Increasingly critical for market integrity.",
        players: [
          "Carbon credit registries and certifiers (Verra, Gold Standard, Puro.earth)",
          "Carbon accounting platforms (Watershed, Persefoni, Salesforce Net Zero Cloud)",
          "MRV technology companies (Sylvera, Pachama, Kayrros)",
          "Audit firms (EY, Deloitte, KPMG sustainability practices)",
        ],
        value_add:
          "Trust and integrity — without credible MRV, the entire climate tech market loses its value proposition",
        margin_characteristics: "high",
        bottlenecks: [
          "Carbon credit quality crisis (Verra phantom credits) eroded trust",
          "Lack of standardized MRV methodologies across carbon removal types",
          "SEC and EU disclosure rules will strain auditor capacity",
        ],
      },
      {
        stage: "End Use / Decarbonization",
        description:
          "The ultimate consumers: corporations buying clean energy, carbon removal credits, and climate software; governments deploying EV infrastructure; individuals purchasing EVs and heat pumps.",
        players: [
          "Enterprise net-zero buyers (Microsoft, Stripe, Shopify — major carbon removal purchasers)",
          "Utilities procuring renewables",
          "Automakers transitioning to EVs",
          "Individual consumers and businesses",
        ],
        value_add:
          "Demand pull — the willingness to pay a green premium (or regulatory compulsion) that funds the entire value chain",
        margin_characteristics: "low",
      },
    ],
    value_concentration:
      "Value concentrates at three points: (1) Technology Development & IP — software platforms enjoy 70-80% gross margins and are the most capital-efficient part of the chain. (2) MRV — high-margin trust layer that is becoming mandatory as regulation tightens; incumbents with audit relationships have strong moats. (3) Raw Materials — concentrated supply and essential demand give mineral suppliers extraordinary pricing power, though margins are cyclical. Project Development is the crucial bottleneck: large-scale deployment unlocks value for the entire chain, but financing and permitting friction slow it dramatically.",
    key_dependencies: [
      "Policy stability — the IRA and EU Green Deal are multi-decade frameworks; political reversal risk is the #1 dependency",
      "Grid infrastructure — all electrification depends on transmission capacity that is severely constrained and slow to build",
      "Mineral supply chains — lithium, cobalt, nickel, and rare earth availability directly constrains battery and solar manufacturing scale",
      "Carbon pricing — the economic viability of many climate tech solutions depends on carbon being priced at $50-100/tCO2, far above the current global average of $6",
      "Corporate demand — net-zero pledges must convert to actual procurement; the 13% execution rate on transition plans is a risk",
    ],
    revenue_flows:
      "Money enters the climate tech ecosystem from three primary sources: (1) Government — the IRA provides $369B through tax credits, grants, and loan guarantees; EU Innovation Fund and member-state subsidies add billions more. These flow to project developers and manufacturers. (2) Corporate procurement — companies purchase renewable energy through PPAs, carbon removal credits, and climate software subscriptions. Frontier Climate's $1B AMC represents the buyer consortium model. (3) Consumers — purchasing EVs, heat pumps, and choosing sustainable products. Within the chain, project developers pay technology companies for equipment and software; asset operators sell energy and services; MRV providers earn fees from both project developers (certification) and buyers (verification). The flow is increasingly shaped by compliance requirements rather than voluntary action alone.",
  });
}

// ── Main LLM Interface ──────────────────────────────────────────

/**
 * Invoke LLM analysis with the given prompts and knowledge corpus.
 *
 * In mock mode (default), this returns pre-crafted realistic JSON data
 * based on the industry extracted from the corpus and the component
 * inferred from the system prompt. This enables full end-to-end
 * development without hitting a real LLM API.
 *
 * In real mode (future), this would send prompts+corpus to an LLM
 * and return the raw response.
 *
 * @param systemPrompt - Instructions for the LLM (defines output format, constraints)
 * @param userPrompt   - The specific question or task for this invocation
 * @param corpus       - The curated knowledge corpus to analyze
 * @returns The LLM's raw response string (in mock mode: a JSON string)
 */
export async function analyzeWithLLM(
  systemPrompt: string,
  userPrompt: string,
  corpus: CuratedKnowledgeCorpus
): Promise<string> {
  if (activeConfig.useMock) {
    return getMockResponse(corpus, systemPrompt);
  }

  // Real mode placeholder — when real LLM integration is added,
  // this will construct the prompt, call the LLM API, and return the response.
  throw new Error(
    "Real LLM mode is not yet implemented. Call configureLLM({useMock: true}) to use mock mode."
  );
}

// ── Mock Response Router ────────────────────────────────────────

function getMockResponse(
  corpus: CuratedKnowledgeCorpus,
  systemPrompt: string
): string {
  const industry = detectIndustry(corpus);

  // Determine which component is calling by inspecting the system prompt
  const component = inferComponent(systemPrompt);
  const isRSSaaS = isRestaurantSaaS(industry);
  const isCT = isClimateTech(industry);

  if (component === "landscape") {
    if (isRSSaaS) return mockLandscapeRestaurantSaaS();
    if (isCT) return mockLandscapeClimateTech();
  }

  if (component === "cast") {
    if (isRSSaaS) return mockCastRestaurantSaaS();
    if (isCT) return mockCastClimateTech();
  }

  if (component === "flow") {
    if (isRSSaaS) return mockFlowRestaurantSaaS();
    if (isCT) return mockFlowClimateTech();
  }

  // Fallback: return a minimal valid structure based on component
  return getFallbackMock(component, industry);
}

/**
 * Infer which reasoning component is calling by examining the system prompt.
 * Components should include their name in the prompt for routing purposes.
 */
function inferComponent(systemPrompt: string): string {
  const lower = systemPrompt.toLowerCase();
  if (lower.includes("landscape") || lower.includes("industry overview") || lower.includes("industry primer")) return "landscape";
  if (lower.includes("cast") || lower.includes("participant") || lower.includes("porters")) return "cast";
  if (lower.includes("flow") || lower.includes("value chain") || lower.includes("porter")) return "flow";
  // Default: try to guess from prompt content
  if (lower.includes("what is this industry")) return "landscape";
  if (lower.includes("who participates")) return "cast";
  if (lower.includes("how does value flow")) return "flow";
  return "landscape"; // safest default
}

function getFallbackMock(component: string, industry: string): string {
  // Return a minimal valid structure so the pipeline doesn't break
  if (component === "landscape") {
    return JSON.stringify({
      description: `No detailed mock data for "${industry}". The landscape component requires a corpus with richer data.`,
      mechanics: `Information not available.`,
      business_models: ["Information not available"],
      key_metrics: [],
      lifecycle_stage: "growing",
      history: `Information about "${industry}" is not available in the current mock corpus.`,
      regulatory_environment: `Information not available.`,
    });
  }
  if (component === "cast") {
    return JSON.stringify({
      suppliers: [],
      buyers: [],
      competitors: [],
      complements: [],
      new_entrants: [],
      substitutes: [],
    });
  }
  if (component === "flow") {
    return JSON.stringify({
      stages: [],
      value_concentration: "Information not available.",
      key_dependencies: [],
      revenue_flows: "Information not available.",
    });
  }
  return "{}";
}
