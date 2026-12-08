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
  reveal: "The full challenge brief and judging criteria are revealed at kickoff on Day 1.",
};

export const arc = {
  blurb:
    "Arc is the world's first fully automated cricket tracking and simulation system. It tracks and models every delivery in real time: batting, bowling, swing, seam, shot and outcome.",
  ball:
    "Arc has worked with Dukes and Kookaburra on smart cricket balls with embedded tracking tags, recording 200 location points per second alongside accelerometer data.",
  stats: [
    { value: "200", unit: "points / sec", label: "Ball location samples" },
    { value: "1st", unit: "of its kind", label: "Fully automated cricket tracking" },
    { value: "Real", unit: "match data", label: "Sensor, video and annotations" },
  ],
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

export type ScheduleItem = { time: string; title: string; note?: string };

export const schedule: { day: string; date: string; items: ScheduleItem[] }[] = [
  {
    day: "Day 1",
    date: "Thursday 10 Dec",
    items: [
      { time: "09:30", title: "Doors open", note: "Check in, breakfast, find a seat." },
      { time: "Morning", title: "Kickoff and challenge brief", note: "Arc reveals the full problem and the data." },
      { time: "Morning", title: "Team formation", note: "No team yet? Form one on the spot." },
      { time: "Afternoon", title: "Workshop with an Arc Principal Engineer" },
      { time: "All day", title: "Build" },
      { time: "17:30", title: "Doors close" },
    ],
  },
  {
    day: "Day 2",
    date: "Friday 11 Dec",
    items: [
      { time: "09:30", title: "Doors open", note: "Keep building." },
      { time: "Deadline", title: "Submissions close", note: "Submit your repo through this site." },
      { time: "Afternoon", title: "Team presentations", note: "An Arc data analyst may join online." },
      { time: "Afternoon", title: "Judging and prizes" },
      { time: "17:30", title: "Doors close" },
    ],
  },
];

export const audience = {
  intro:
    "Open to current undergraduate students from any degree and any year. No cricket knowledge needed: this is a data problem, and Arc will supply any insight you need.",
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
  { title: "In person", detail: "Build at CCI across both days and present at the end of Day 2." },
];

export const submissionSteps = [
  {
    title: "Keep your code in a GitHub repo",
    detail: "Private is fine and expected, since you are working with Arc data. Put a README in it explaining what you built and how to run it.",
  },
  {
    title: "Connect the repo on the submit page",
    detail: "Install the Human in the Loop GitHub App on only your hackathon repo. This is how we share it with Arc.",
  },
  {
    title: "Fill in the form",
    detail: "Team, project summary, links to slides or a demo, and how you approached AI responsibly.",
  },
  {
    title: "Arc engineers get access automatically",
    detail: "When you submit, Arc's Principal Engineers are invited to your repo and we record the exact commit you submitted.",
  },
];

export const faqs = [
  {
    q: "Who can take part?",
    a: "Current undergraduate students only, from any university, degree or year. Registration on Luma is subject to approval and places are limited.",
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
    q: "Why does the submit page ask me to install a GitHub App?",
    a: "Your repo will usually be private. The app lets us invite Arc's Principal Engineers to the one repo you choose, and nothing else. You can uninstall it once judging is over.",
  },
  {
    q: "Can I resubmit?",
    a: "Yes. Submit again before the deadline and we update your entry with the latest commit.",
  },
  {
    q: "Is food provided?",
    a: "Yes, food is provided throughout both days.",
  },
  {
    q: "Who do I contact with questions?",
    a: "Email k.jayavel@arts.ac.uk.",
  },
];

export const hosts = ["Timothy Chen", "Mohamed Sahal", "Kayalvizhi Jayavel", "Olga Sutskova", "Astryd Park"];
