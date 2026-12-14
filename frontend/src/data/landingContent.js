export const NAV_SECTIONS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'features', label: 'Features', href: '#features', hasDropdown: true },
  { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
  { id: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  { id: 'research', label: 'Research', href: '#research' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const HERO_METRICS = [
  {
    value: 6,
    suffix: '',
    label: 'Core AI & PM Modules',
    detail: 'Cost, Delay, Materials, Progress, XAI, Reports',
  },
  {
    value: 6,
    suffix: '',
    label: 'Benchmarked ML Models',
    detail: 'Linear/Logistic, Random Forest, XGBoost',
  },
  {
    value: 12,
    suffix: '',
    label: 'MySQL Schema Entities',
    detail: 'Projects, Tasks, Costs, Delays, SHAP & Alerts',
  },
  {
    value: 7,
    suffix: '',
    label: 'Workflow Pipeline Steps',
    detail: 'From Project Intake to Continuous Tracking',
  },
];

export const ABOUT_CONTENT = {
  heading: 'About Our Project',
  lead: 'Construction projects frequently face budget overruns, scheduling problems, material price fluctuations, and unexpected delays.',
  body: 'Our system combines machine learning, predictive analytics, and project management tools to help construction professionals make informed decisions.',
  cards: [
    {
      key: 'overview',
      title: 'Project Overview',
      summary:
        'An integrated builders intelligence platform uniting machine learning cost estimation, delay risk classification, material price tracking, and project execution workflows inside one unified SaaS architecture.',
      tag: 'Platform Scope',
    },
    {
      key: 'problem',
      title: 'Problem Statement',
      summary:
        'Conventional spreadsheets and static estimation formulas fail to capture nonlinear interactions among built-up area, material volatility, workforce shortages, and weather disruptions—leading to silent cost escalation and missed handovers.',
      tag: 'Industry Challenge',
    },
    {
      key: 'solution',
      title: 'Proposed Solution',
      summary:
        'We integrate trained Random Forest and XGBoost pipelines with SHAP explainability, historical material price series, and rule-based corrective guidance backed by a Flask REST API and relational MySQL storage.',
      tag: 'AI + PM Architecture',
    },
    {
      key: 'objectives',
      title: 'Project Objectives',
      summary:
        'Deliver transparent cost predictions against planned budgets, classify schedule delay risk before milestones slip, separate observed market prices from time-series forecasts, and generate audit-ready PDF reports.',
      tag: 'Measurable Outcomes',
    },
  ],
};

export const FEATURES_DATA = [
  {
    id: 'cost-estimation',
    title: 'AI Construction Cost Estimation',
    description:
      'Predict construction costs using project size, materials, labour, location, and other project information.',
    videoSrc: '/media/videos/feature-cost-estimation.mp4',
    posterSrc: '/media/posters/feature-cost-estimation.jpg',
    videoAlt: 'Construction engineers reviewing architectural floor plans and structural blueprints',
    badge: 'Regression ML',
    modelType: 'Random Forest Regressor & XGBoost Regressor',
    inputs: [
      'Project type, construction location, built-up area, and floor count',
      'Cement, steel, sand, and brick material quantities',
      'Labour headcount, labour cost, material cost, equipment, and overhead expenses',
    ],
    outputs: [
      'Predicted total construction cost vs. planned budget comparison',
      'Estimated budget variance and cost overrun risk classification',
      'SHAP feature attributions highlighting dominant cost drivers',
    ],
  },
  {
    id: 'project-management',
    title: 'Project Management',
    description:
      'Manage project details, tasks, budgets, deadlines, team members, and project status.',
    videoSrc: '/media/videos/feature-project-management.mp4',
    posterSrc: '/media/posters/feature-project-management.jpg',
    videoAlt: 'Overhead view of architects and project leads collaborating over building layouts',
    badge: 'Operations Hub',
    modelType: 'Relational MySQL Portfolio & Task Engine',
    inputs: [
      'Project metadata, land and built-up dimensions, quality grade, and timelines',
      'Planned budget allocations, labour assignments, and material specifications',
      'Task dependencies, assignees, due dates, and execution statuses',
    ],
    outputs: [
      'Full CRUD lifecycle across active residential, commercial, and infrastructure builds',
      'Real-time expenditure vs. planned budget tracking across portfolio KPIs',
      'Automated alert surfacing for overdue tasks and budget drift',
    ],
  },
  {
    id: 'delay-prediction',
    title: 'Delay Risk Prediction',
    description:
      'Predict whether a project is at risk of delay and estimate additional delay days where supported by the trained model.',
    videoSrc: '/media/videos/feature-delay-prediction.mp4',
    posterSrc: '/media/posters/feature-delay-prediction.jpg',
    videoAlt: 'Site engineers inspecting blueprints and field metrics on an active construction site',
    badge: 'Classification ML',
    modelType: 'Logistic Regression, Random Forest & XGBoost Classifiers',
    inputs: [
      'Project size, planned duration, active workforce count, and current status',
      'Weather conditions, material availability, and labour availability ratings',
      'Completed work percentage vs. planned progress percentage and prior delay history',
    ],
    outputs: [
      'Delay risk tier (Low, Medium, High) with calibrated delay probability',
      'Estimated additional delay days when a dedicated duration regressor is enabled',
      'Top risk drivers paired with rule-based corrective schedule actions',
    ],
  },
  {
    id: 'material-forecasting',
    title: 'Material Price Forecasting',
    description:
      'Track material prices such as cement, steel, sand, bricks, and other construction materials. Clearly distinguish actual price data from forecasts.',
    videoSrc: '/media/videos/feature-material-forecasting.mp4',
    posterSrc: '/media/posters/feature-material-forecasting.jpg',
    videoAlt: 'Workers pouring concrete into reinforced structural formwork on site',
    badge: 'Price Intelligence',
    modelType: 'Historical Time-Series Tracking & Separated Forecast Series',
    inputs: [
      'Recorded supplier unit prices for cement, steel, sand, bricks, gravel, and paint',
      'Timestamped historical price updates and supplier metadata',
      'Authorized price adjustments submitted through authenticated APIs',
    ],
    outputs: [
      'Interactive historical unit price charts with percentage change indicators',
      'Explicit visual separation between verified historical prices and modeled forecasts',
      'Procurement timing insights for volatile structural commodities',
    ],
  },
  {
    id: 'progress-monitoring',
    title: 'Construction Progress Monitoring',
    description:
      'Track planned and actual progress using project updates, completed tasks, and progress charts.',
    videoSrc: '/media/videos/feature-progress-monitoring.mp4',
    posterSrc: '/media/posters/feature-progress-monitoring.jpg',
    videoAlt: 'Multi-story structural steel frame rising alongside tower cranes',
    badge: 'Schedule Control',
    modelType: 'Planned vs. Actual Variance Analytics',
    inputs: [
      'Task start dates, target due dates, completion percentages, and status updates',
      'Field progress logs comparing scheduled S-curve milestones to actual completion',
      'Milestone sign-offs and critical-path task flags',
    ],
    outputs: [
      'Side-by-side planned vs. actual progress bars and trajectory line charts',
      'Task breakdown donut/pie charts by completion state',
      'Automatic slip notifications when actual progress lags behind baseline schedules',
    ],
  },
  {
    id: 'explainable-ai',
    title: 'Explainable AI',
    description:
      'Use SHAP to explain which factors influence cost estimates and delay predictions.',
    videoSrc: '/media/videos/feature-explainable-ai.mp4',
    posterSrc: '/media/posters/feature-explainable-ai.jpg',
    videoAlt: 'Construction engineer walking through structural warehouse carrying blueprints',
    badge: 'SHAP + Rules',
    modelType: 'SHAP TreeExplainer & Rule-Based Advisory Engine',
    inputs: [
      'Feature vectors passed to trained cost regression and delay classification models',
      'Project resource constraints, weather exposure, and budget variance telemetry',
      'Threshold rules governing supplier, workforce, and schedule interventions',
    ],
    outputs: [
      'Per-prediction positive and negative SHAP contribution breakdowns',
      'Global feature importance charts across trained ensembles',
      'Clear separation between AI predictions and deterministic rule-based recommendations',
    ],
  },
];

export const PORTFOLIO_PROJECTS = [
  {
    id: 'commercial-tech-hub',
    title: 'Apex Business Tech Complex',
    category: 'Commercial',
    imageSrc: '/media/images/portfolio-commercial.jpg',
    imageAlt: 'Modern glass and structural steel commercial high-rise building exterior',
    area: '42,000 sq.ft',
    floors: '8 Floors + Basement',
    timeline: '16 Months Planned',
    quality: 'Grade-A Curtain Wall & RCC',
    summary:
      'Reference commercial build profile covering reinforced concrete framing, MEP core routing, and structural curtain-wall glazing.',
    enquirySubject: 'Project Enquiry: Commercial Building (~42,000 sq.ft / 8 Floors)',
    enquiryMessage:
      'Project Type: Commercial Complex\nLocation / City: [Enter your city]\nBuilt-up Area: ~42,000 sq.ft (8 Floors)\nTarget Timeline: 16 months\nKey Requirements: AI cost estimation, structural BOQ planning, and delay risk assessment.',
  },
  {
    id: 'residential-highrise',
    title: 'Crownstone Residential Towers',
    category: 'Residential',
    imageSrc: '/media/images/portfolio-residential.jpg',
    imageAlt: 'Multi-story residential apartment towers and urban skyline buildings',
    area: '28,500 sq.ft',
    floors: '12 Floors',
    timeline: '18 Months Planned',
    quality: 'Premium Residential Finish',
    summary:
      'Reference residential tower specification built for phased slab pours, cement/steel price tracking, and milestone labour scheduling.',
    enquirySubject: 'Project Enquiry: Residential Tower (~28,500 sq.ft / 12 Floors)',
    enquiryMessage:
      'Project Type: Multi-Story Residential\nLocation / City: [Enter your city]\nBuilt-up Area: ~28,500 sq.ft (12 Floors)\nTarget Timeline: 18 months\nKey Requirements: Material quantity cost forecast (cement, steel, bricks) and milestone tracking.',
  },
  {
    id: 'mixed-use-plaza',
    title: 'Meridian Mixed-Use Plaza',
    category: 'Mixed-Use',
    imageSrc: '/media/images/portfolio-tower.jpg',
    imageAlt: 'High-rise mixed-use tower with tower crane active during evening structural build',
    area: '55,000 sq.ft',
    floors: '14 Floors',
    timeline: '20 Months Planned',
    quality: 'Turnkey Structural + Interiors',
    summary:
      'Reference mixed-use retail and office structure designed around active tower-crane logistics and weather-risk schedule buffering.',
    enquirySubject: 'Project Enquiry: Mixed-Use Plaza (~55,000 sq.ft / 14 Floors)',
    enquiryMessage:
      'Project Type: Mixed-Use Retail & Office\nLocation / City: [Enter your city]\nBuilt-up Area: ~55,000 sq.ft (14 Floors)\nTarget Timeline: 20 months\nKey Requirements: Budget variance checks, crane/equipment scheduling, and SHAP risk breakdown.',
  },
  {
    id: 'heavy-civil-earthworks',
    title: 'Ironstone Civil & Site Grading',
    category: 'Infrastructure',
    imageSrc: '/media/images/portfolio-industrial.jpg',
    imageAlt: 'Heavy yellow excavator loading rock and earth into dump truck on civil site',
    area: '65,000 sq.ft Site',
    floors: 'Foundation & Earthworks',
    timeline: '9 Months Planned',
    quality: 'Heavy Civil Grade',
    summary:
      'Reference civil excavation, soil stabilization, and heavy foundation package tracking equipment utilization and weather downtime risks.',
    enquirySubject: 'Project Enquiry: Civil Excavation & Foundation (~65,000 sq.ft Site)',
    enquiryMessage:
      'Project Type: Industrial / Heavy Civil Foundation\nLocation / City: [Enter your city]\nSite Area: ~65,000 sq.ft\nTarget Timeline: 9 months\nKey Requirements: Earthwork equipment budgeting, labour planning, and weather delay prediction.',
  },
];

export const ENQUIRY_GUIDE_STEPS = [
  {
    step: '01',
    title: 'Choose a Reference Build',
    detail: 'Browse the portfolio templates below or pick your build type (Residential, Commercial, Industrial).',
  },
  {
    step: '02',
    title: 'Include Core Dimensions',
    detail: 'Specify city/location, built-up area (sq.ft), floor count, and your expected start or completion window.',
  },
  {
    step: '03',
    title: 'Send via Email or WhatsApp',
    detail: 'Submit directly in the Contact & WhatsApp Desk below—presets auto-format your project message.',
  },
  {
    step: '04',
    title: 'Run Full AI Estimates',
    detail: 'Create an account in Get Started to unlock ML cost prediction, delay probability, and PDF reports.',
  },
];

export const ENQUIRY_PRESETS = [
  {
    id: 'residential-villa',
    label: 'Residential Villa',
    subject: 'Project Enquiry: Residential Villa Construction',
    message:
      'Project Type: Residential Villa\nLocation / City: [Enter your city]\nBuilt-up Area: [e.g., 3,200 sq.ft / 2 Floors]\nTarget Timeline: [e.g., 10 months]\nNotes: Looking for cost estimation and material tracking.',
  },
  {
    id: 'commercial-office',
    label: 'Commercial Complex',
    subject: 'Project Enquiry: Commercial Building Estimate',
    message:
      'Project Type: Commercial Building\nLocation / City: [Enter your city]\nBuilt-up Area: [e.g., 18,000 sq.ft / 4 Floors]\nTarget Timeline: [e.g., 14 months]\nNotes: Need budget variance and schedule delay risk review.',
  },
  {
    id: 'industrial-shed',
    label: 'Industrial / Civil',
    subject: 'Project Enquiry: Industrial Warehouse / Civil Build',
    message:
      'Project Type: Industrial Warehouse\nLocation / City: [Enter your city]\nBuilt-up Area: [e.g., 30,000 sq.ft]\nTarget Timeline: [e.g., 12 months]\nNotes: Interested in structural steel cost and contractor scheduling.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register and create a construction project',
    description:
      'Create a secure authenticated account and register your build with location, project type, quality grade, and target timelines.',
    icon: 'FolderPlus',
  },
  {
    step: '02',
    title: 'Enter project details and construction requirements',
    description:
      'Input built-up area, floor counts, material quantities (cement, steel, sand, bricks), workforce levels, and planned budget.',
    icon: 'ClipboardList',
  },
  {
    step: '03',
    title: 'Submit project information to the AI models',
    description:
      'Validated payloads flow through the Flask REST API to Scikit-learn and XGBoost inference pipelines for preprocessing.',
    icon: 'Cpu',
  },
  {
    step: '04',
    title: 'Generate predicted construction cost',
    description:
      'Compare the predicted total cost from trained regression models directly against your planned budget to surface variance.',
    icon: 'Calculator',
  },
  {
    step: '05',
    title: 'Analyze project delay risk',
    description:
      'Classify delay risk as Low, Medium, or High using schedule progress, weather exposure, and material/labour availability.',
    icon: 'AlertTriangle',
  },
  {
    step: '06',
    title: 'View explanations and corrective recommendations',
    description:
      'Inspect SHAP feature contributions showing why an estimate moved, paired with distinct rule-based corrective actions.',
    icon: 'Sparkles',
  },
  {
    step: '07',
    title: 'Monitor project progress through the dashboard',
    description:
      'Track ongoing tasks, actual expenditure, material prices, and export ReportLab PDF summaries throughout construction.',
    icon: 'BarChart3',
  },
];

export const RESEARCH_CONTENT = {
  background: {
    title: 'Research Background',
    text: 'Capital construction projects exhibit high sensitivity to material price shifts, fragmented scheduling visibility, and site-level uncertainties such as weather and crew availability. Traditional manual quantity-surveying and static spreadsheet contingencies rarely adapt dynamically once execution begins.',
  },
  existingSystem: {
    title: 'Existing System Limitations',
    points: [
      'Manual cost spreadsheets rely on fixed per-square-foot rules that ignore multi-variable interactions.',
      'Standalone project management trackers record delays after they occur rather than predicting schedule risk proactively.',
      'Black-box predictive prototypes provide point estimates without explaining which project inputs drove the risk.',
    ],
  },
  proposedSystem: {
    title: 'Proposed Integrated System',
    points: [
      'Couples a relational MySQL project management suite with Flask-served Scikit-learn and XGBoost pipelines.',
      'Treats cost prediction as a continuous regression problem and delay-risk prediction as a supervised classification problem (with delay-duration estimation modeled as a separate regression task when configured).',
      'Integrates SHAP explanations alongside deterministic rule-based recommendations and ReportLab PDF documentation.',
    ],
  },
  researchGap: {
    title: 'Identified Research Gap',
    text: 'Existing academic studies typically isolate cost regression or schedule delay classification as offline notebook experiments without connecting live project state, transparent SHAP attributions, material price history, and actionable mitigation workflows in a production-structured web application.',
  },
  algorithms: [
    {
      task: 'Cost Estimation (Regression Task)',
      description: 'Predicts continuous total project expenditure from structural, material, labour, and location features.',
      models: [
        { name: 'Linear Regression', role: 'Interpretable parametric baseline model' },
        { name: 'Random Forest Regressor', role: 'Bagged decision tree ensemble capturing nonlinear feature interactions' },
        { name: 'XGBoost Regressor', role: 'Gradient boosted trees optimized for tabular cost accuracy' },
      ],
    },
    {
      task: 'Delay Risk Prediction (Classification Task)',
      description:
        'Classifies schedule slip risk (Low / Medium / High or Binary Delay Risk). Delay-duration prediction (additional delay days) is handled as a separate regression task when implemented.',
      models: [
        { name: 'Logistic Regression', role: 'Linear probabilistic baseline classifier' },
        { name: 'Random Forest Classifier', role: 'Bootstrap ensemble resilient to noisy site indicators' },
        { name: 'XGBoost Classifier', role: 'Regularized gradient boosting for calibrated risk probabilities' },
      ],
    },
  ],
  datasets: [
    {
      name: 'Construction Cost Dataset',
      features:
        'Project type, location tier, built-up area, floor count, cement/steel/sand/brick quantities, labour count, labour/material/equipment/other costs, and total actual cost target.',
    },
    {
      name: 'Schedule & Delay Risk Dataset',
      features:
        'Project type, size, planned duration, worker count, weather risk, material & labour availability indices, planned vs. completed progress %, prior delay flags, and delay outcome target.',
    },
    {
      name: 'Material Price Time Series',
      features:
        'Dated unit prices for cement, steel, sand, bricks, gravel, and paint, separating observed historical logs from projected trend forecasts.',
    },
  ],
  architectureLayers: [
    {
      layer: 'Presentation Layer',
      tech: 'React.js, Tailwind CSS, Framer Motion, Recharts',
      role: 'Responsive SaaS UI, accessible forms, interactive charts, and SHAP visualizers',
    },
    {
      layer: 'Application & API Layer',
      tech: 'Python Flask REST API, JWT Auth, Flask-Mail, ReportLab',
      role: 'Input validation, RBAC security, PDF generation, SMTP notifications, and ML routing',
    },
    {
      layer: 'AI & Explainability Engine',
      tech: 'Pandas, NumPy, Scikit-learn, XGBoost, SHAP',
      role: 'Feature pipelines, regression/classification inference, and TreeExplainer attributions',
    },
    {
      layer: 'Persistence Layer',
      tech: 'MySQL Relational Database (12 Normalized Tables)',
      role: 'Users, projects, tasks, materials, price logs, expenses, predictions, SHAP factors & alerts',
    },
  ],
  evaluationMetrics: {
    cost: [
      { metric: 'MAE', fullName: 'Mean Absolute Error', status: 'Evaluated in Stage 5 after training' },
      { metric: 'RMSE', fullName: 'Root Mean Squared Error', status: 'Evaluated in Stage 5 after training' },
      { metric: 'MAPE', fullName: 'Mean Absolute Percentage Error', status: 'Evaluated in Stage 5 after training' },
      { metric: 'R²', fullName: 'Coefficient of Determination', status: 'Evaluated in Stage 5 after training' },
    ],
    delay: [
      { metric: 'Accuracy', fullName: 'Overall Classification Accuracy', status: 'Evaluated in Stage 6 after training' },
      { metric: 'Precision', fullName: 'Positive Predictive Value', status: 'Evaluated in Stage 6 after training' },
      { metric: 'Recall', fullName: 'True Positive Sensitivity', status: 'Evaluated in Stage 6 after training' },
      { metric: 'F1-Score', fullName: 'Harmonic Mean of Precision & Recall', status: 'Evaluated in Stage 6 after training' },
      { metric: 'ROC-AUC', fullName: 'Area Under ROC Curve', status: 'Evaluated in Stage 6 after training' },
    ],
  },
};
