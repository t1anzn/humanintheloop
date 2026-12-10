// Single source of truth for everything the site says about the event.
// Edit this file to update copy; every page reads from here.

export const event = {
  name: "CCI Human in the Loop",
  year: 2026,
  tagline: "Hackathon · Live industry problems from Arc",
  dates: {
    label: "10-11 Dec 2026",
    long: "Thursday 10 and Friday 11 December 2026",
    hours: "09:30 - 17:30 both days",
    calendarStart: "2026-12-10T09:30:00Z",
    calendarEnd: "2026-12-11T17:30:00Z",
  },
  venue: {
    name: "UAL Creative Computing Institute",
    address: "272 High Holborn, London WC1V 7EY",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=272+High+Holborn+London+WC1V+7EY",
  },
  registerUrl: "https://luma.com/9ntb8k1l",
  /** Printable two-page schedule and judging criteria, served from public/. */
  dayPlanUrl: "/day-plan.pdf",
  repoUrl: "https://github.com/t1anzn/humanintheloop",
  contactEmail: "k.jayavel@arts.ac.uk",
  organiser: "UAL CCI ACM Student Chapter",
  partner: "Arc",
} as const;

export const track = {
  tag: "Sport",
  title: "Responsible AI for Classifying Decisive Moments",
  summary:
    "Work on open problems Arc will tackle over the next year, as part of a system built to help adjudicate decisions at the top levels of cricket.",
  detail:
    "You get real smart-ball sensor data, backed by video and annotations. Explore how data and AI can make tough calls more accurate, and how to keep a human in the loop when the stakes are high.",
};

export type Challenge = {
  title: string;
  /** What the problem is and why it matters. */
  problem: string;
  /** What teams are asked to build. */
  task: string;
  /** Anything else to know: the data, constraints, tips. */
  points?: string[];
  links?: { label: string; href: string }[];
};

/**
 * Arc's challenges. While this is empty the site says they are revealed at kickoff.
 * The repo is public, so don't commit or push them before Arc has presented.
 */
export const challenges: Challenge[] = [
  {
    title: "LBW (leg before wicket) detection",
    problem:
      "In cricket, a batter may be out if the ball hits their leg pads, was going to hit the stumps, and did not hit the bat before the pads. Arc's technology can reliably predict whether the ball would have gone on to hit the stumps, but it does not currently distinguish between bat and pad.",
    task: "Find out whether LBWs can be detected using accelerometer and location data.",
    points: [
      "The dataset has accelerometer and location data for four cases: bat only, pad only, pad then bat, and bat then pad.",
      "Every data point comes with video and annotations. Arc will describe each case in detail on the day.",
      "For an example, watch Virat Kohli given not out because the ball hit his bat first.",
    ],
    links: [
      {
        label: "Watch the Kohli review",
        href: "https://www.skysports.com/cricket/news/11488694/should-virat-kohli-have-been-given-out-lbw-after-controversial-review",
      },
    ],
  },
  {
    title: "Catch detection",
    problem:
      "If a fielder catches the ball after it touches the bat and before it bounces, the batter is out. This is usually uncontroversial, but when the ball is caught low to the ground it can be very difficult to tell whether it bounced first.",
    task: "Find out whether you can detect if the ball hit the ground before being caught, using only accelerometer and location data.",
    points: [
      "Every data point comes with video and annotations.",
      "For an example, find the video in the article captioned \"Marcus Labuschagne falls sweeping\", a contentious catch by Joe Root at midwicket.",
    ],
    links: [
      {
        label: "See the Labuschagne catch",
        href: "https://www.skysports.com/cricket/news/11788540/england-vs-australia-day-five-of-second-ashes-test-in-a-nutshell",
      },
    ],
  },
];

export const arc = {
  url: "https://www.arcsim.io",
  blurb:
    "Arc is the world's first fully automated cricket tracking and simulation system. It tracks and models every delivery in real time: batting, bowling, swing, seam, shot and outcome.",
  ball:
    "Arc has worked with Dukes and Kookaburra on smart cricket balls with embedded tracking tags, recording 200 location points per second alongside accelerometer data.",
};

export const prizes = [
  {
    place: "1st",
    title: "Lord's tour + internship interview",
    detail: "A tour of Lord's Cricket Ground and an interview for a potential summer internship with Arc.",
  },
  {
    place: "2nd",
    title: "Lord's tour",
    detail: "A tour of Lord's Cricket Ground, the home of cricket.",
  },
  {
    place: "3rd",
    title: "Arc caps",
    detail: "Arc-branded baseball caps for the whole team.",
  },
];

/**
 * A row's end time is the next row's start, so only start times are written here.
 * `moment` marks an instant, like a deadline or closing time, that has no end.
 */
export type ScheduleItem = { time: string; title: string; note?: string; highlight?: boolean; moment?: boolean };

// Each day is in a different room, on different floors. Keep this in step with the printed day plan.
export const schedule: { day: string; date: string; room: string; items: ScheduleItem[] }[] = [
  {
    day: "Day 1",
    date: "Thursday 10 Dec",
    room: "Blueprint Café",
    items: [
      { time: "09:30", title: "Registration", note: "In Blueprint Café. Bring your student ID." },
      { time: "09:45", title: "Welcome and briefing" },
      { time: "10:00", title: "The challenge and technical briefing", note: "Arc presents, then Q&A." },
      { time: "11:00", title: "Team formation", note: "No team yet? Form one on the spot." },
      { time: "11:30", title: "Hacking begins", highlight: true },
      { time: "12:30", title: "Lunch served" },
      { time: "13:30", title: "Hacking continues" },
      { time: "17:30", title: "Venue closes for the day", moment: true },
    ],
  },
  {
    day: "Day 2",
    date: "Friday 11 Dec",
    room: "HH308",
    items: [
      { time: "09:30", title: "Doors open and check-in", note: "In HH308 today, not Blueprint Café. Bring your student ID again." },
      { time: "09:45", title: "Hacking continues" },
      { time: "12:30", title: "Lunch served" },
      { time: "13:30", title: "Hacking continues" },
      {
        time: "16:00",
        title: "Hacking ends",
        note: "Submit your demo video or presentation (max 4 minutes) and repo link via the form.",
        highlight: true,
        moment: true,
      },
      { time: "16:00", title: "Networking", note: "While the judges review submissions." },
      {
        time: "17:00",
        title: "Awards ceremony",
        note: "3rd, 2nd and 1st place revealed, with each team presenting as they collect their award.",
        highlight: true,
      },
      { time: "17:30", title: "Close", moment: true },
    ],
  },
];

export const judging = {
  intro:
    "We're looking for AI that supports human judgement, not replaces it. A simple, honest, well-explained solution can beat a complex one.",
  // Arc's criteria. All five carry equal weight.
  criteria: [
    {
      title: "Technical approach",
      detail:
        "Does your methodology suit the business requirements? Did you show creativity and find solutions well suited to the problem, rather than defaulting to standard techniques? Is the methodology feasible, and is it likely to get good results?",
    },
    {
      title: "Human in the loop",
      detail:
        "This is about your process, not the end product. Did you use AI responsibly? Did you play a key role in shaping the final product, or default to throwing the data at an LLM? Do you understand the problem and its complexities?",
    },
    {
      title: "Explainability and usability",
      detail:
        "Do you understand how and why your system works? Do you know its strengths and weaknesses, and have you thought about its risks? Is it easy to use for a technical user?",
    },
    {
      title: "Results, robustness and reproducibility",
      detail:
        "Did you solve the problem, and does it work on unseen data? How does it deal with edge cases and noisy or unusual data? Are its predictions deterministic and reproducible?",
    },
    {
      title: "Communication",
      detail:
        "Have you communicated your results effectively? Have you chosen data visualisations that show the key features? Is your work easy to understand from your demo video or presentation?",
    },
  ],
  notes: [
    "All five criteria carry equal weight.",
    "Both challenges are judged on the same criteria.",
    "AI tools are welcome. Tell us briefly how you used them.",
    "The judges' decisions are final.",
  ],
};

export const audience = {
  intro:
    "Open to current undergraduate students at UK universities, from any degree and any year. No cricket knowledge needed: this is a data problem, and Arc will supply any insight you need.",
  skills: [
    "Data science",
    "Software development",
    "Algorithms",
    "Physics",
    "Sports science",
    "Business analysis",
    "Project management",
    "Design",
  ],
};

export const rules = [
  { title: "Teams of 1 to 5", detail: "Come solo or bring a team. Every member must register on Luma separately." },
  { title: "Form teams on the day", detail: "Don't have a team? You can form or join one at kickoff." },
  { title: "Any tech, used responsibly", detail: "Use whatever languages, tools and AI you like, as long as you use them responsibly." },
  { title: "In person", detail: "Build at CCI across both days. Bring an active UK student ID, checked at check-in each day." },
];

export const submissionSteps = [
  {
    title: "Keep your code in a GitHub repo",
    detail: "Private is fine and expected, since you are working with Arc data. Put a README in it explaining what you built and how to run it, so the judges can reproduce your results.",
  },
  {
    title: "Give Arc access",
    detail: "If the repo is private, add Arc's Principal Engineers as collaborators. The submit page lists their GitHub usernames.",
  },
  {
    title: "Fill in the form",
    detail: "Paste your repo link and a link to your demo video or presentation (4 minutes max), then add your team, a project summary and how you approached AI responsibly.",
  },
  {
    title: "Update it until the deadline",
    detail: "Submit again with the same repo link as often as you like. Your latest entry is the one that gets judged.",
  },
];

export const faqs = [
  {
    q: "Who can take part?",
    a: "Current undergraduate students at UK universities, from any degree or year. Registration on Luma is subject to approval and places are limited.",
  },
  {
    q: "Where do I go each day?",
    a: "Day 1 is in Blueprint Café and Day 2 is in HH308, both at CCI, 272 High Holborn. Head straight to that day's room for check-in.",
  },
  {
    q: "What should I bring?",
    a: "An active UK-based student ID. It is checked at check-in on both days.",
  },
  {
    q: "Do I need to know about cricket?",
    a: "No. It is a data problem. Arc will be on hand to explain anything about the sport you need.",
  },
  {
    q: "How big can my team be?",
    a: "Up to 5 people, or go solo. If you already have a team, each member still registers on Luma individually.",
  },
  {
    q: "Can I use AI tools?",
    a: "Yes, any technology including AI is allowed, as long as you use it responsibly. The submission form asks how you did.",
  },
  {
    q: "My repo is private. How does Arc see it?",
    a: "Add Arc's Principal Engineers as collaborators on the repo under Settings, then Collaborators. Their GitHub usernames are on the submit page. You can remove them once judging is over.",
  },
  {
    q: "Do we need a demo video or presentation?",
    a: "Yes, one or the other, up to 4 minutes. Explain the problem, your approach, your results and its limitations, and show your project working if you can. It lets the judges see what you built without installing it. For a video, YouTube (unlisted), Loom or Google Drive all work. For a presentation, Google Slides, Canva or a PDF on Google Drive all work. Either way, make sure anyone with the link can open it.",
  },
  {
    q: "How is it judged?",
    a: "On five equally weighted criteria: technical approach, human in the loop, explainability and usability, results, robustness and reproducibility, and communication. See the Judging section above for the questions behind each one.",
  },
  {
    q: "Can I resubmit?",
    a: "Yes. Submit again with the same repo link before the deadline and we update your entry.",
  },
  {
    q: "Is food provided?",
    a: "Yes, lunch is served on both days.",
  },
  {
    q: "Who do I contact with questions?",
    a: "Ask any organiser on the day, or email k.jayavel@arts.ac.uk.",
  },
];

export const hosts = [
  "Timothy Chen",
  "Mohamed Sahal",
  "Kayalvizhi Jayavel",
  "Olga Sutskova",
  "Astryd Park",
  "Nishit Joshi",
  "Paree Ruggins",
];
