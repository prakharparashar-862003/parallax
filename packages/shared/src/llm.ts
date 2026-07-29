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

// ── Friction mock responses

function mockFrictionRestaurantSaaS(): string {
  return JSON.stringify({
    problems: [
      {
        id: "high-turnover",
        description:
          "Restaurant industry employee turnover averages 73% annually, the highest of any sector. Constant hiring, onboarding, and retraining drains management time and erodes service consistency. This is the single most cited operational pain point across restaurant operators.",
        who_feels_it: [
          "Restaurant operators (independent and chain)",
          "General managers",
          "Shift supervisors",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Low average wages ($15.87/hr vs. $29.96/hr private sector average)",
          "Limited career advancement paths in hourly roles",
          "High-stress, physically demanding work environment",
          "Irregular scheduling making work-life balance difficult",
        ],
        accepted_as_normal: true,
      },
      {
        id: "thin-margins",
        description:
          "Restaurants operate on razor-thin margins: 3-6% for full-service and 6-9% for quick-service. A single cost increase in food, labor, or rent can wipe out profitability. Operators have almost no buffer against external shocks.",
        who_feels_it: [
          "Restaurant owners and operators",
          "Independent restaurant entrepreneurs",
          "Franchisees",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Food costs represent 28-35% of revenue and are volatile",
          "Labor costs at 25-35% of revenue with upward wage pressure",
          "Occupancy costs at 5-10% of revenue in prime locations",
          "Limited pricing power — diners are price-sensitive",
        ],
        accepted_as_normal: true,
      },
      {
        id: "delivery-commissions",
        description:
          "Third-party delivery platforms (DoorDash, Uber Eats, Grubhub) charge commission fees of 15-30% per order, often exceeding the restaurant's own margin on the order. Restaurants feel trapped — they need delivery volume to compete but lose money on every third-party order.",
        who_feels_it: [
          "Restaurant operators",
          "Independent restaurants (most affected)",
          "Quick-service and fast-casual concepts",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Aggregator duopoly/oligopoly with high bargaining power",
          "Restaurants lack the marketing reach to drive direct ordering",
          "Customer habit formed around aggregator apps",
          "Aggregators control the customer relationship and data",
        ],
        accepted_as_normal: false,
      },
      {
        id: "fragmented-tech",
        description:
          "Restaurant operators juggle 5-10 disconnected software systems: POS, online ordering, reservations, inventory, labor scheduling, accounting, loyalty, and delivery management. These systems rarely talk to each other, creating data silos, duplicate data entry, and reconciliation headaches.",
        who_feels_it: [
          "Restaurant operators",
          "General managers",
          "Multi-location operators",
          "Franchise owners",
        ],
        severity: "pain",
        frequency: "constant",
        root_causes: [
          "Vendor lock-in — POS systems are hard to replace",
          "Lack of industry-standard APIs between vertical tools",
          "Acquisition-driven consolidation creating frankenstein platforms",
          "Each department (operations, marketing, finance) buys own tools",
        ],
        accepted_as_normal: true,
      },
      {
        id: "labor-shortage",
        description:
          "Persistent labor shortages across both front-of-house and back-of-house roles. Restaurants compete with gig economy platforms, retail, and warehousing for the same worker pool. Many operators report running at 70-80% of desired staffing levels.",
        who_feels_it: [
          "Restaurant operators",
          "Kitchen managers",
          "Franchise owners",
        ],
        severity: "pain",
        frequency: "regular",
        root_causes: [
          "Competition from gig economy (DoorDash, Instacart) for flexible workers",
          "Post-pandemic workforce reduction — 1M+ restaurant workers left the industry permanently",
          "Immigration policy constraints affecting kitchen staff pipeline",
          "Wage pressure from big-box retailers and Amazon warehouses",
        ],
        accepted_as_normal: false,
      },
      {
        id: "food-waste",
        description:
          "Restaurants lose an estimated $162 billion globally to food waste annually, with 40% occurring at the preparation stage due to poor inventory management and forecasting. Reducing waste by 2% can increase net margins by 15-20%, yet most operators lack the tools.",
        who_feels_it: [
          "Restaurant operators",
          "Kitchen managers",
          "Sustainability-conscious chains",
        ],
        severity: "pain",
        frequency: "constant",
        root_causes: [
          "Manual inventory tracking with poor accuracy",
          "Inability to forecast demand accurately (weather, events, seasonality)",
          "Over-preparation to avoid running out of menu items",
          "Lack of real-time waste tracking and analytics",
        ],
        accepted_as_normal: true,
      },
      {
        id: "pci-compliance",
        description:
          "PCI DSS 4.0 compliance (effective 2025) requires significant POS system upgrades for payment security. Many smaller restaurants are running outdated systems that won't meet the new standard, risking fines and losing the ability to process card payments.",
        who_feels_it: [
          "Independent restaurant operators",
          "Small chain operators",
          "IT managers at enterprise chains",
        ],
        severity: "pain",
        frequency: "regular",
        root_causes: [
          "PCI DSS 4.0 introduces new requirements for payment security",
          "Legacy on-premise POS systems cannot be patched to comply",
          "Independent operators lack IT expertise to navigate compliance",
          "Cost of hardware refresh is significant for thin-margin businesses",
        ],
        accepted_as_normal: false,
      },
    ],
    most_cited: [
      "high-turnover",
      "thin-margins",
      "delivery-commissions",
      "labor-shortage",
      "fragmented-tech",
      "food-waste",
      "pci-compliance",
    ],
  });
}

function mockFrictionClimateTech(): string {
  return JSON.stringify({
    problems: [
      {
        id: "regulatory-uncertainty",
        description:
          "Climate tech companies face significant regulatory uncertainty across jurisdictions. The SEC climate disclosure rule, EU CSRD, and potential political shifts create an unstable compliance landscape. Companies must build for regulations that may change with each election cycle — a risk cited by 47% of climate tech founders.",
        who_feels_it: [
          "Climate tech startups and scale-ups",
          "Carbon accounting platform companies",
          "Project developers relying on tax credits",
          "Enterprise sustainability teams",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Political polarization around climate policy",
          "Jurisdictional fragmentation (US SEC vs. EU CSRD vs. state-level rules)",
          "IRA provisions at risk from administration changes",
          "Carbon pricing absence in the US creates policy vacuum",
        ],
        accepted_as_normal: false,
      },
      {
        id: "high-capex",
        description:
          "Hardware climate tech (battery manufacturing, direct air capture, green hydrogen, fusion) requires enormous upfront capital. A single battery gigafactory costs $2-5 billion and takes 3-5 years to reach production. This capital intensity limits the number of players and makes scaling dependent on policy support and patient capital.",
        who_feels_it: [
          "Hardware climate tech startups",
          "Project developers and infrastructure funds",
          "Investors in climate hardware",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Physical infrastructure requires massive upfront investment",
          "Venture capital timelines (10-year funds) mismatch infrastructure timelines (20+ years)",
          "Limited pool of infrastructure investors willing to take technology risk",
          "Manufacturing scale-up is inherently slow and capital-intensive",
        ],
        accepted_as_normal: true,
      },
      {
        id: "long-sales-cycles",
        description:
          "Enterprise sales cycles in climate tech average 12-18 months due to the complexity of sustainability procurement, involvement of multiple stakeholders (sustainability, procurement, finance, legal), and the fact that carbon accounting/SaaS is a new budget category without established procurement processes. 54% of founders cite this as a primary scaling barrier.",
        who_feels_it: [
          "Climate SaaS startups",
          "Carbon accounting platform companies",
          "Climate fintech companies",
        ],
        severity: "pain",
        frequency: "constant",
        root_causes: [
          "Carbon accounting is a new budget category — no established procurement playbook",
          "Multiple stakeholder involvement (sustainability, finance, legal, IT, procurement)",
          "Enterprise compliance timelines are inherently slow",
          "Buyers need to build internal consensus on methodology before selecting tools",
        ],
        accepted_as_normal: true,
      },
      {
        id: "greenwashing",
        description:
          "The credibility crisis in voluntary carbon markets — 90%+ of rainforest offset credits from Verra were found to be 'phantom credits' — has eroded trust across the entire climate tech ecosystem. Companies making genuine climate claims are guilty until proven innocent. This damages demand for carbon removal and offsets.",
        who_feels_it: [
          "Carbon removal and offset companies",
          "Corporate sustainability buyers",
          "MRV (monitoring, reporting, verification) companies",
          "Climate tech investors",
        ],
        severity: "critical",
        frequency: "regular",
        root_causes: [
          "Verra phantom credit scandal exposed systemic quality failures",
          "Lack of standardized MRV methodologies across carbon project types",
          "Low-quality offset projects flooding the market at unsustainably low prices",
          "Media and activist scrutiny creates reputational risk for corporate buyers",
        ],
        accepted_as_normal: false,
      },
      {
        id: "talent-gap",
        description:
          "Climate tech competes with big tech (Google, Meta, OpenAI, etc.) for AI/ML engineers, data scientists, and software talent. Climate companies typically offer lower compensation and are perceived as riskier career bets. The talent gap is most acute in software roles where climate domain knowledge is also needed.",
        who_feels_it: [
          "Climate tech startups (especially software)",
          "Carbon accounting platform companies",
          "Climate analytics companies",
        ],
        severity: "pain",
        frequency: "regular",
        root_causes: [
          "Compensation disparity with big tech and AI companies",
          "Perceived career risk — climate tech startups seen as less stable",
          "Niche skill requirement — need both domain expertise and technical skills",
          "Limited pipeline from university programs that combine climate + CS",
        ],
        accepted_as_normal: false,
      },
      {
        id: "mrv-challenges",
        description:
          "Measurement, Reporting, and Verification (MRV) remains the Achilles' heel of climate tech. Without credible, standardized MRV, carbon credits, corporate net-zero claims, and climate investments are built on sand. Current MRV approaches are expensive, slow, inconsistent across methodologies, and difficult to automate.",
        who_feels_it: [
          "Carbon credit registries and certifiers",
          "Corporate sustainability teams",
          "Climate tech investors and due diligence teams",
          "Regulators (SEC, EU)",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "No universal MRV standard — methodologies vary by project type and certifier",
          "Manual verification processes are expensive and slow (auditor site visits)",
          "Satellite and sensor-based MRV is promising but not yet widely accepted",
          "Auditor capacity constraints — limited number of qualified verifiers",
        ],
        accepted_as_normal: false,
      },
      {
        id: "grid-interconnection",
        description:
          "Renewable energy and storage projects face 3-5+ year grid interconnection queues in most US regions. The transmission infrastructure needed to connect new clean generation to demand centers is severely constrained and slow to permit and build. This bottleneck delays project timelines and increases costs.",
        who_feels_it: [
          "Renewable energy developers",
          "Energy storage project developers",
          "EV charging network operators",
          "Utilities",
        ],
        severity: "critical",
        frequency: "constant",
        root_causes: [
          "Transmission infrastructure buildout takes 7-15 years from planning to operation",
          "Interconnection queue backlogs at regional transmission operators",
          "Siting and permitting challenges for new transmission lines",
          "Misaligned incentives — incumbent generators benefit from transmission scarcity",
        ],
        accepted_as_normal: true,
      },
    ],
    most_cited: [
      "regulatory-uncertainty",
      "high-capex",
      "mrv-challenges",
      "greenwashing",
      "long-sales-cycles",
      "grid-interconnection",
      "talent-gap",
    ],
  });
}

// ── Remedy mock responses

function mockRemedyRestaurantSaaS(): string {
  return JSON.stringify({
    solutions: [
      {
        id: "toast-pos",
        description:
          "Toast provides an integrated cloud POS and restaurant management platform covering payment processing, online ordering, kitchen display, inventory, labor scheduling, and CRM. Serves 100K+ locations with $3.9B annualized payment volume. The dominant mid-market and upmarket platform.",
        provider: "Toast Inc.",
        provider_type: "startup",
        maturity: "established",
        addressed_problem_description:
          "Fragmented restaurant technology — consolidates POS, payments, online ordering, and operations into one platform. Addresses PCI compliance with cloud-native security. Provides data layer across previously siloed systems.",
        gaps: [
          "Not affordable for many independent restaurants (starting ~$69/month/terminal plus hardware)",
          "Primarily US-focused; limited international coverage",
          "Inventory management module considered weaker than best-of-breed alternatives",
          "Lock-in: switching from Toast is operationally disruptive and expensive",
        ],
        switching_cost: "high",
      },
      {
        id: "square-restaurants",
        description:
          "Square for Restaurants offers a simpler, more affordable POS solution integrated with Square's payment processing and broader ecosystem (Square Online, Square Loyalty, Square Payroll). Strong in SMB, counter-service, and quick-service segments.",
        provider: "Square (Block Inc.)",
        provider_type: "enterprise",
        maturity: "established",
        addressed_problem_description:
          "Low-cost, easy-to-deploy POS for smaller operators. Reduces technology fragmentation with Square ecosystem integrations. Addresses PCI compliance through integrated payments.",
        gaps: [
          "Feature depth insufficient for complex full-service and enterprise restaurants",
          "Limited advanced inventory management",
          "Weaker in fine dining and high-touch service models",
        ],
        switching_cost: "medium",
      },
      {
        id: "marginedge-inventory",
        description:
          "MarginEdge provides restaurant-specific invoice processing and inventory management. Automates invoice data entry via OCR, tracks food costs in real-time, and integrates with major POS systems. $45M Series C, focused on the inventory niche.",
        provider: "MarginEdge",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "Food waste and poor inventory visibility — automates what is traditionally a manual, error-prone process. Reduces food costs by 2-5% through real-time cost tracking and waste identification.",
        gaps: [
          "Does not solve POS or payment processing — must integrate with existing POS",
          "Focused on inventory only; does not address labor scheduling or CRM",
          "Primarily US market; international expansion limited",
        ],
        switching_cost: "medium",
      },
      {
        id: "7shifts-scheduling",
        description:
          "7shifts is a specialized restaurant labor scheduling and team management platform. Handles shift scheduling, time-off requests, labor compliance, tip pooling, and team communication. Integrates with most major POS systems.",
        provider: "7shifts",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "Labor scheduling inefficiency and high turnover — reduces manager time spent on scheduling by 80% and improves employee retention through better schedule predictability and communication.",
        gaps: [
          "Does not address root causes of turnover (wages, career paths, working conditions)",
          "Limited to scheduling and team management — no payroll processing",
          "Dependent on POS integration for sales-based labor forecasting",
        ],
        switching_cost: "low",
      },
      {
        id: "direct-ordering",
        description:
          "Direct online ordering platforms (Olo, Lunchbox, Popmenu, Toast Online Ordering) enable restaurants to accept orders through their own website and app, bypassing third-party aggregator commissions. Growing at 20%+ annually as restaurants seek to reclaim margins and customer relationships.",
        provider: "Olo, Lunchbox, Toast, and others",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "Third-party delivery commissions (15-30%) — direct ordering reduces commission costs to 0-5% (payment processing only). Restaurants retain customer data and relationship.",
        gaps: [
          "Restaurants must drive their own traffic — no built-in customer acquisition like DoorDash/Uber Eats",
          "Requires marketing investment to shift customer behavior away from aggregator apps",
          "Does not solve delivery logistics — restaurants need their own drivers or a delivery-as-a-service partner",
          "Fragmented market with many providers; no clear single leader",
        ],
        switching_cost: "medium",
      },
      {
        id: "ai-forecasting",
        description:
          "AI-powered demand forecasting and inventory optimization platforms (e.g., PreciTaste, ClearCOGS, 5-Out) use machine learning on historical sales, weather, events, and foot traffic data to predict demand and automate ordering. Emerging category with strong ROI data.",
        provider: "PreciTaste, ClearCOGS, 5-Out, and others",
        provider_type: "startup",
        maturity: "emerging",
        addressed_problem_description:
          "Food waste from poor forecasting — AI reduces over-preparation and stockouts. Early adopters report 2-5% reduction in food costs. Also addresses labor allocation by predicting peak demand periods.",
        gaps: [
          "Requires clean historical data that many independent restaurants lack",
          "High upfront cost and integration complexity for small operators",
          "Accuracy depends on data quality — garbage in, garbage out",
          "Limited adoption; most restaurants still use manual methods or simple rules",
        ],
        switching_cost: "low",
      },
      {
        id: "manual-processes",
        description:
          "Many independent restaurants still rely on spreadsheets, paper tickets, whiteboards, and phone calls for inventory, scheduling, ordering, and customer management. This is the default 'solution' for operators who can't afford or don't trust technology platforms.",
        provider: "Manual processes (spreadsheets, paper, phone)",
        provider_type: "manual",
        maturity: "established",
        addressed_problem_description:
          "Lowest upfront cost approach. No vendor lock-in. Familiar to operators who have always worked this way. Addresses the 'I can't afford software' concern, though at enormous hidden cost in efficiency and margin.",
        gaps: [
          "Zero automation — all data entry and analysis is manual and error-prone",
          "No real-time visibility into costs, sales, or waste",
          "Does not address PCI compliance, delivery integration, or customer data collection",
          "The hidden cost in manager hours and margin loss often exceeds software subscription costs",
        ],
        switching_cost: "low",
      },
    ],
    uncovered_problems: [
      "High employee turnover (73%) — no software solution fundamentally addresses the root causes of restaurant turnover (low wages, limited career paths, irregular schedules). Scheduling tools help at the margin but can't fix structural wage and career issues.",
      "Razor-thin 3-6% margins — technology can reduce costs at the margin but the fundamental economics of the restaurant business (labor-intensive, perishable inventory, fixed occupancy costs) mean margins are structurally low and no SaaS solution changes that equation.",
    ],
  });
}

function mockRemedyClimateTech(): string {
  return JSON.stringify({
    solutions: [
      {
        id: "watershed-carbon-accounting",
        description:
          "Watershed provides enterprise carbon accounting software that automates GHG emissions measurement across Scope 1, 2, and 3. Integrates with ERP, travel, cloud, and supply chain data sources. Serves major enterprises including Shopify, Stripe, and Walmart. $1.8B valuation.",
        provider: "Watershed",
        provider_type: "startup",
        maturity: "established",
        addressed_problem_description:
          "Carbon accounting complexity and regulatory compliance burden (SEC, CSRD) — automates data collection and reporting that would otherwise require large sustainability teams and manual spreadsheet work. Addresses greenwashing concerns through auditable emissions data.",
        gaps: [
          "Primarily serves large enterprises; mid-market companies underserved",
          "Scope 3 (supply chain) measurement remains partially estimated due to supplier data gaps",
          "Does not provide carbon removal or offset procurement — measurement only",
          "High price point ($50K-$500K+/year) limits addressable market",
        ],
        switching_cost: "high",
      },
      {
        id: "climeworks-dac",
        description:
          "Climeworks operates direct air capture (DAC) facilities that remove CO2 directly from the atmosphere and store it permanently underground. Sells carbon removal credits to corporates (Microsoft, Stripe, Shopify) at $600-1000/ton. $1.6B valuation.",
        provider: "Climeworks",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "Need for permanent, verifiable carbon removal (vs. avoidance offsets) — DAC provides high-integrity carbon removal with clear MRV. Addresses greenwashing concerns by offering credits that represent real, measurable, permanent removal.",
        gaps: [
          "Extremely expensive ($600-1000/ton vs. $5-15/ton for low-quality offsets)",
          "Current capacity is tiny (<10,000 tons/year vs. billions needed)",
          "Energy-intensive process — must be powered by renewables to be net-negative",
          "Scaling to meaningful capacity requires massive capital investment and decades",
        ],
        switching_cost: "low",
      },
      {
        id: "sylvera-mrv",
        description:
          "Sylvera provides independent carbon credit ratings and quality assessments. Uses satellite imagery, machine learning, and on-the-ground data to evaluate whether carbon projects deliver real emissions reductions. Addresses the credibility crisis in carbon markets.",
        provider: "Sylvera",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "MRV credibility crisis and greenwashing — provides independent, technology-enabled quality assessment that carbon credit buyers can trust. Replaces reliance on self-reported project data and infrequent auditor visits.",
        gaps: [
          "Ratings cover only a subset of carbon project types (forestry, some tech)",
          "Buyer adoption of ratings as procurement criterion is still growing",
          "Does not replace the need for registry-level reform (Verra, Gold Standard)",
          "Commercial model depends on carbon market growth which is uncertain",
        ],
        switching_cost: "low",
      },
      {
        id: "northvolt-batteries",
        description:
          "Northvolt manufactures sustainable lithium-ion batteries for EVs and grid storage in Europe. Uses hydroelectric power and recycled materials to produce batteries with 80% lower carbon footprint than Asian alternatives. $12B valuation.",
        provider: "Northvolt",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "High-CAPEX battery manufacturing and supply chain dependency on Asia — provides regional, low-carbon battery supply for European automakers and grid storage. Addresses the mineral supply chain bottleneck through recycling integration.",
        gaps: [
          "Massive capital requirements limit number of players who can compete",
          "Still dependent on lithium, cobalt, nickel supply chains (partially addressed through recycling)",
          "Production capacity insufficient relative to projected EV demand",
          "Geographic concentration in Europe — does not serve North American or Asian markets directly",
        ],
        switching_cost: "high",
      },
      {
        id: "persefoni-enterprise",
        description:
          "Persefoni provides climate management and accounting platform with particular strength in financial services. Helps banks, insurers, and asset managers measure financed emissions (Scope 3 Category 15) and comply with climate disclosure regulations.",
        provider: "Persefoni",
        provider_type: "startup",
        maturity: "growing",
        addressed_problem_description:
          "Financial sector carbon accounting complexity — addresses the unique challenge of measuring portfolio-level emissions for banks and asset managers. Supports regulatory compliance (SEC, EU SFDR, TCFD).",
        gaps: [
          "Focused on financial services vertical; less suitable for other industries",
          "Financed emissions methodologies are still evolving — results carry uncertainty",
          "Competition from generalist platforms (Watershed, Salesforce Net Zero Cloud) expanding into finance",
        ],
        switching_cost: "medium",
      },
      {
        id: "patch-marketplace",
        description:
          "Patch provides a carbon credit marketplace API that enables any platform to embed carbon removal purchases. Developer-first approach — companies like EQT, Bain, and Apollo use Patch to offer carbon removal to their customers and portfolio companies.",
        provider: "Patch",
        provider_type: "startup",
        maturity: "emerging",
        addressed_problem_description:
          "Fragmented carbon credit purchasing — simplifies procurement by aggregating carbon removal suppliers behind a single API. Reduces the complexity of evaluating and purchasing from multiple carbon removal providers.",
        gaps: [
          "Quality depends on the underlying projects in the marketplace",
          "API model requires developer integration — not turnkey for non-technical buyers",
          "Relatively small carbon removal supply limits transaction volume",
          "Does not address the fundamental supply shortage of high-quality carbon removal",
        ],
        switching_cost: "low",
      },
      {
        id: "in-house-sustainability",
        description:
          "Many enterprises build in-house sustainability teams that manage carbon accounting, reporting, and offset procurement using spreadsheets, consultants, and manual data collection. This is the default approach for companies not yet ready to invest in specialized climate software.",
        provider: "In-house teams + spreadsheets + consultants",
        provider_type: "manual",
        maturity: "established",
        addressed_problem_description:
          "Full control over data and methodology. Avoids vendor lock-in. Can be customized to the company's specific needs. The approach that companies use before reaching the scale where dedicated software ROI is clear.",
        gaps: [
          "Extremely labor-intensive — sustainability teams spend 60-80% of time on data collection and cleaning vs. strategy",
          "Prone to errors and inconsistencies — manual spreadsheet processes don't scale",
          "Cannot keep up with evolving regulatory requirements (SEC, CSRD updates)",
          "Audit trail is weak — difficult to defend emissions claims to regulators or stakeholders",
          "Does not enable real-time decision-making or scenario analysis",
        ],
        switching_cost: "low",
      },
    ],
    uncovered_problems: [
      "Grid interconnection backlog (3-5+ year queues) — no software solution can solve the physical and regulatory constraints of transmission infrastructure buildout. This is a policy and investment problem, not a technology gap.",
      "Talent gap relative to big tech — compensation disparity between climate tech and AI/big tech companies cannot be solved by any product. Requires structural changes in how climate companies are funded and how talent is compensated (e.g., equity structures, mission alignment incentives).",
      "Political/regulatory reversal risk — the possibility that the IRA or key climate policies could be rolled back after elections is a systemic risk that no company or product can eliminate. Companies can only build in flexibility and geographic diversification.",
    ],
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

  if (component === "friction") {
    if (isRSSaaS) return mockFrictionRestaurantSaaS();
    if (isCT) return mockFrictionClimateTech();
  }

  if (component === "remedy") {
    if (isRSSaaS) return mockRemedyRestaurantSaaS();
    if (isCT) return mockRemedyClimateTech();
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
  // Check explicit component names first (most specific)
  if (lower.includes("you are friction")) return "friction";
  if (lower.includes("you are remedy")) return "remedy";
  if (lower.includes("you are landscape")) return "landscape";
  if (lower.includes("you are cast")) return "cast";
  if (lower.includes("you are flow")) return "flow";
  // Fallback: keyword-based detection
  if (lower.includes("problem") || lower.includes("pain point")) return "friction";
  if (lower.includes("solution")) return "remedy";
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
  if (component === "friction") {
    return JSON.stringify({
      problems: [],
      most_cited: [],
    });
  }
  if (component === "remedy") {
    return JSON.stringify({
      solutions: [],
      uncovered_problems: [],
    });
  }
  return "{}";
}
