export type Accent = "green" | "pink" | "blue" | "red" | "maroon" | "orange";

export type Section =
  | { label: string; items: string[] }
  | { label: string; criteria: [name: string, percent: number][] };

export interface AfkEvent {
  slug: string;
  title: string;
  photo: string;
  accent: Accent;
  summary: string;
  /** Short facts shown on the card and event page. */
  facts: string[];
  /** Everyone who signs up, captain included. min 1 / max 1 means a solo event. */
  team: { min: number; max: number };
  /** Separate brackets inside one event. A student can enter each one once. */
  divisions?: { label: string; options: string[] };
  /** Entries accepted before the event is full. */
  capacity?: number;
  sections: Section[];
}

export const events: AfkEvent[] = [
  {
    slug: "laro-ng-lahi",
    title: "Laro Ng Lahi",
    photo: "laro-ng-lahi",
    accent: "green",
    summary:
      "Highlights traditional Filipino games that emphasize teamwork, strategy, and cultural appreciation. These activities promote camaraderie and sportsmanship among participants while engaging in classic Filipino recreational pastimes.",
    facts: ["Teams of 5", "8 teams", "Knockout"],
    team: { min: 5, max: 5 },
    capacity: 8,
    sections: [
      {
        label: "General Format",
        items: [
          "All participants must be bonafide and currently enrolled students of CCIS at PUP Manila.",
          "Members are permitted to form a team regardless of specific program, year, or section.",
          "Knockout system: only winning teams advance.",
          "Total 8 teams, with 5 members each.",
          'A "Battle for Third" will be held between Semifinal losers.',
        ],
      },
      {
        label: "Game Draw Mechanic",
        items: [
          "Coin toss participation between team captains before matches.",
          "Winner earns right to randomly pick from pool of 7 games.",
          "Games Pool: Chinese Garter, Patintero, Batuhan Bola, Sekyu (Agawan Base), Sack Race, Jackstone, and Calamansi Relay.",
          "No re-rolls allowed.",
        ],
      },
      {
        label: "Win Conditions",
        items: [
          "Patintero: Most successful cross-overs in two 2-min halves. Tiebreak: 1-min Golden Goal.",
          "Sekyu: First to touch opponent's base or tag all opponents.",
          "Batuhan Bola: 3-min limit; team with most players remaining wins.",
          "Relays (Sack/Calamansi): First team to have all members finish the course.",
          "Jackstone: Relay sequence (Onesies to Exhibition) completion.",
        ],
      },
      {
        label: "Scoring & Conduct",
        items: [
          "Win: 5 Points. Loss: 3 Points.",
          "No substitutions permitted once match starts.",
          "Intentional physical contact beyond rules results in warning/foul.",
          "Cheating results in immediate disqualification.",
          "Marshal's decision is final.",
        ],
      },
    ],
  },
  {
    slug: "digital-art",
    title: "Digital Art Competition",
    photo: "digital-art",
    accent: "pink",
    summary:
      "Showcases digital artistic skills through original artworks reflecting technology, education, or social issues. The competition proper is held face-to-face.",
    facts: ["Solo", "Face-to-face", "1 hr 30 min"],
    team: { min: 1, max: 1 },
    sections: [
      {
        label: "Mechanics",
        items: [
          "Bring your own device.",
          "Use exclusively mobile/tablet apps (Ibis Paint, Procreate, Autodesk, etc.).",
          "Use of online assets results in point deduction.",
          "Time: 1 hour and 30 minutes.",
          "Submit project file for verification.",
        ],
      },
      {
        label: "Technical Specs",
        items: [
          "Size: A3 (11.7 x 16.5 inches / 3508 x 4961 pixels).",
          "Resolution: 300 DPI.",
          "Max Size: 30MB; Format: .png.",
        ],
      },
      {
        label: "Rules & Social Media",
        items: [
          "AI Art is STRICTLY PROHIBITED.",
          "All work must be original within the period.",
          "Submission via GDrive link.",
          "Facebook Reactions: Share (+5), Heart (+3), Like (+1). Counted until announced deadline.",
        ],
      },
      {
        label: "Judging Criteria",
        criteria: [
          ["Relevance to Theme", 30],
          ["Originality/Innovation", 25],
          ["Technical Execution", 25],
          ["Overall Impact", 10],
          ["Social Media Engagement", 10],
        ],
      },
    ],
  },
  {
    slug: "ideathon",
    title: "Ideathon: Advancing ICT for the People",
    photo: "ideathon",
    accent: "blue",
    summary:
      "Teams of 8 brainstorm systemic/technical solutions focusing on innovation and inclusivity for industry problems.",
    facts: ["Teams of 8", "2 days", "Pitching"],
    team: { min: 8, max: 8 },
    sections: [
      {
        label: "Day 1: Ideation Phase",
        items: [
          "Problem statement presented at start.",
          "Teams have 2.5 hours to develop technical solutions.",
          "Focus: Inclusivity, accessibility, and solving equity gaps.",
          "Deliverables: Pitch deck with diagrams/UI prototypes.",
        ],
      },
      {
        label: "AI Authenticity Mandate",
        items: [
          "AI permitted as collaborative tool if declared at end.",
          "Aha! moments and unique logic must be human-centric.",
          "Facilitators conduct logic spot checks.",
        ],
      },
      {
        label: "Day 2: Pitching Championship",
        items: [
          "10-min Pitch Presentation (Strictly enforced).",
          "5-min Q&A Session for judges.",
          "Team cohesion and technical understanding assessed.",
        ],
      },
      {
        label: "Judging Framework",
        criteria: [
          ["Innovation", 30],
          ["Feasibility", 25],
          ["Social Impact", 25],
          ["Inclusivity", 20],
        ],
      },
      {
        label: "Awards",
        items: [
          "Overall Champions: Top 3 Teams.",
          "Special: Best Presentation, Most Creative Solution, CCISkolars Choice Award.",
        ],
      },
    ],
  },
  {
    slug: "esports",
    title: "ESports Tournament",
    photo: "esports",
    accent: "red",
    summary:
      "Competitive online tournaments promoting strategic thinking and sportsmanship across League of Legends, Valorant, and Mobile Legends.",
    facts: ["Teams of 5 + 1 sub", "Online", "3 games"],
    team: { min: 5, max: 6 },
    divisions: { label: "Game", options: ["League of Legends", "Valorant", "Mobile Legends"] },
    sections: [
      {
        label: "General Format",
        items: [
          "ALL matches ONLINE only.",
          "Teams: 5 main + 1 substitute.",
          "Brackets: Bo1, Bo3, or Bo5.",
          "Team Captain orientation mandatory.",
        ],
      },
      {
        label: "Integrity Rules",
        items: [
          "No smurfing, scripting, or 3rd party apps.",
          "30-min early check-in requirement.",
          "Strike system: 2 warnings; 3rd is immediate DQ.",
          "Pause Limit: 10 minutes total per match.",
        ],
      },
      {
        label: "League of Legends",
        items: [
          "Soft Fearless Draft method.",
          "Physical ID + Face verification via Discord check-in.",
          "Screenshot verification by moderator.",
        ],
      },
      {
        label: "Valorant Rules",
        items: [
          "Map selection: Wheel of Names randomization.",
          "Side determined by coin toss.",
          "Teabagging strictly prohibited.",
        ],
      },
      {
        label: "Mobile Legends",
        items: [
          "Elims/Semis Bo1; Finals Bo3.",
          "Emotes/Recalls limited to once only.",
          "Foul system: 2 fouls result in DQ.",
        ],
      },
    ],
  },
  {
    slug: "battle-of-the-bands",
    title: "Battle of the Bands",
    photo: "battle-of-the-bands",
    accent: "maroon",
    summary:
      "Three-phase musical competition for CCIS bands emphasizing technical mastery and unique arrangement.",
    facts: ["Bands", "3 phases", "15-min sets"],
    // The published mechanics give no band size. Adjust if the council sets one.
    team: { min: 2, max: 10 },
    sections: [
      {
        label: "Battle Structure",
        items: [
          "ELIMINATION: One cover song of choice.",
          "SHOWDOWN: New cover; scores reset.",
          "ULTIMATE STAGE: Choice piece + Organizers' Choice song.",
        ],
      },
      {
        label: "Performance Logistics",
        items: [
          "Total time: 15 mins (including transitions).",
          "Setup/Sound Check: 5-10 mins.",
          "Penalty: 0.5 pts deduction per 30s overtime.",
          "Bands provide own instruments and gear.",
        ],
      },
      {
        label: "Judging Criteria",
        criteria: [
          ["Musicality/Skill", 35],
          ["Originality", 30],
          ["Stage Presence", 25],
          ["Audience Engagement", 10],
        ],
      },
      {
        label: "Awards",
        items: [
          "Top 3 Finalists prizes.",
          "Specialty: Best Vocalist, Guitar, Bass, Drums, Cover Song.",
          "Students' Choice popularity award.",
        ],
      },
    ],
  },
  {
    slug: "table-games",
    title: "Table Games",
    photo: "table-games",
    accent: "orange",
    summary:
      "Strategic matches in Chess, Sudoku, and Rubik's Cube. Top 3 in each receive certificates and prizes.",
    facts: ["Solo", "3 games", "Same-day awards"],
    team: { min: 1, max: 1 },
    divisions: { label: "Game", options: ["Chess", "Sudoku", "Rubik's Cube"] },
    sections: [
      {
        label: "Chess (Rapid)",
        items: [
          "Format: Single-elimination.",
          "Time: 15 mins Rapid format (FIDE rules).",
          "Tiebreak: 5-min Blitz match.",
          "No electronic devices permitted.",
        ],
      },
      {
        label: "Sudoku Mechanics",
        items: [
          "15 mins max per puzzle.",
          "Head-to-head bracket (Top 8 to Final 2).",
          "Tiebreaker: mini 4x4 or 6x6 Sudoku.",
          "Criteria: Accuracy, Time, Error Count.",
        ],
      },
      {
        label: "Rubik's Cube",
        items: [
          "Individual time trials; staff scrambles cube.",
          "1-min inspection time.",
          "Best of 2-3 attempts recorded.",
          "Misalignment results in penalty/DNF.",
        ],
      },
      {
        label: "General Guidelines",
        items: [
          "Register at booth before start.",
          "All winners awarded same day.",
          "Judges' decisions final.",
        ],
      },
    ],
  },
];

export const findEvent = (slug: string | undefined) => events.find((event) => event.slug === slug);
export const isTeamEvent = (event: AfkEvent) => event.team.max > 1;
