/* ==========================================================================
   content.js — THE ONLY FILE YOU NEED TO EDIT
   --------------------------------------------------------------------------
   Everything on the site comes from here. Change the text between quotes,
   save, commit. Rules of thumb:
   - Keep the commas and brackets exactly as they are.
   - To add an item to a list, copy an existing { ... } block, paste it,
     put a comma between blocks, and edit it.
   - Leave a link as "" to hide its button.
   - Before you publish: no Amex numbers, thresholds, rule logic or
     internal names. Public or synthetic data only.
   ========================================================================== */

window.SITE = {

  name: "Aminur",
  role: "Sr Analyst, Risk Management @ American Express",
  headline: "Learning ML one camp at a time.",
  intro: "I'm a risk analyst on the First-Party Fraud Strategy team, at work. In my own time I am busy exploring and currently building machine learning and AI skills. Say hi to me and my trail buddy below.",

  // The hero scene: your dog's name, and things you say when clicked.
  dog: "Sheru",
  quips: [
    "Hi!",
    "Next camp: ML model of my own.",
    "Currently learning: scikit-learn.",
    "Click the ground and Sheru will fetch.",
    "The tent is base camp. My projects live there.",
    "Every summit starts with one step."
  ],

  links: {
    linkedin: "https://www.linkedin.com/in/aminurar57/",
    github:   "https://github.com/aminurar57",
    email:    "",          // optional, e.g. "you@example.com"
    resume:   ""           // e.g. "resume.pdf" after you upload a PDF next to index.html
  },

  /* ---------- Projects ----------
     stage:  a short label shown above the title (anything you like)
     status: "live", "building", "planned" or "soon"
             "soon" shows a dashed placeholder card. Replace those
             blocks with your real projects as you ship them.
     stack:  tools used, shown as small tags
     Links:  leave "" until they exist; buttons appear automatically. */
  projects: [
    {
      stage: "Base camp",
      status: "building",
      name: "Movie Recommendation System",
      what: "A content-based recommender built on the TMDB 5000 movies dataset. Each film's overview, genres, keywords, cast and director are merged into one text profile, vectorised, and compared with cosine similarity to suggest the five closest films. Served as a Streamlit app.",
      learned: "Text preprocessing, bag-of-words vectors, similarity search and shipping a model as an app. Built by following CampusX's tutorial; my own extensions come next.",
      stack: ["Python", "pandas", "scikit-learn", "NLTK", "Streamlit"],
      repo: "", demo: "", post: ""
    },
    {
      stage: "The climb",
      status: "soon",
      name: "Next project",
      what: "Feel free to chip in your ideas, until than I am busy learning",
      learned: "",
      stack: [],
      repo: "", demo: "", post: ""
    },
    {
      stage: "Summit push",
      status: "soon",
      name: "Coming in 2027",
      what: "An applied AI project. Details when there's something worth showing.",
      learned: "",
      stack: [],
      repo: "", demo: "", post: ""
    }
  ],

  /* ---------- About ---------- */
  about: [
    "Strategy is mostly about solving a solution and building a long term system along the way",
    "That's the part most machine learning courses skip, and the part I know best. Now I'm adding ML and AI domain knowledge and working on 1 project at a time."
  ],

  experience: [
    {
      org: "American Express",
      role: "Senior Analyst, Risk Management",
      when: "Dec 2024 to present",
      points: [
        "Promoted to Senior Analyst in Aug 2026, after starting as Analyst, Risk Management (Dec 2024 to Jul 2026)."
      ]
    },
    {
      org: "OYO",
      role: "Business Analyst",
      when: "Jun 2024 to Dec 2024",
      points: [
        "Analysed key metrics with cross-functional teams to forecast demand and optimise pricing.",
        "Built interactive Power BI dashboards on SQL and Python so teams could make decisions in real time.",
        "Streamlined reporting, cutting data retrieval time by 20%.",
        "Gave revenue teams insight into customer behaviour and market dynamics."
      ]
    },
    {
      org: "Alcheringa, IIT Guwahati",
      role: "Head, Corporate Relations and Marketing",
      when: "May 2022 to Jun 2023",
      points: [
        "Led a team of 200+ to run the largest post-COVID edition of the cultural festival, with 150,000+ attendees.",
        "Negotiated sponsorships with major companies and local businesses, growing the festival budget 17% year on year.",
        "Cut operating costs by 10% through in-kind partnerships. Earlier: Marketing Executive (Jan 2021 to May 2022)."
      ]
    }
  ],

  // Education: [qualification, school, years]
  education: [
    ["B.Tech, Civil Engineering", "IIT Guwahati", "2020 to 2024"],
    ["Class 10-12, CBSE", "Dakshana Foundation & JNV", "2018 to 2020"],
     ["Class 6-10, CBSE", "Jawahar Navodaya Vidyalaya (JNV)", "2013 to 2018"]
  ],

  toolkit: ["SQL", "Statistics", "Anomaly detection", "Fraud strategy", "Python", "Stakeholder communication"],

  // What you're learning: [skill, when]
  learning: [
    ["scikit-learn & model evaluation", "Dec 2026"],
    ["XGBoost, LightGBM, SHAP", "Jan 2027"],
    ["FastAPI, Docker, MLflow", "Feb 2027"],
    ["LLMs, RAG, agents, evals", "Mar 2027"]
  ],

  // The route: [stage, start "YYYY-MM-DD", end "YYYY-MM-DD"]
  roadmap: [
    ["Foundations",    "2026-11-30", "2027-01-11"],
    ["Fraud ML",       "2027-01-11", "2027-02-22"],
    ["AI engineering", "2027-02-22", "2027-04-05"],
    ["Next role",      "2027-04-05", "2027-05-31"]
  ],

  /* ---------- Notes / writing ----------
     Newest first. url: a LinkedIn post, a blog, anything. "" = coming soon. */
  notes: [
    { date: "2027-01", title: "What fraud analysts know that most ML courses never teach", url: "" },
    { date: "2026-12", title: "Z-score alerts are simple. Getting them right isn't.", url: "" },
    { date: "2026-12", title: "A model that is 99.8% accurate and catches no fraud", url: "" },
    { date: "2026-11", title: "Why a fraud analyst is learning machine learning in public", url: "" }
  ],

  /* ---------- Beyond work ---------- */
  life: [
    { title: "Mountains", text: "Winter in Kinnaur, Spiti on the list. Mountain roads are where I think best." },
    { title: "Riding", text: "A Royal Enfield Meteor 350 and any excuse for a long road." },
    { title: "Games", text: "Video games, mostly for the love of it." },
    { title: "Writing", text: "Working on a short book, Start Before You're Ready." }
  ]
};
