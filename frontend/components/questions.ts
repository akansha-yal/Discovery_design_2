// Question definitions for the SIGNAL/NET descent flow.
// Mix of single-choice, slider, and free-text.

export type Option = {
  id: string;
  label: string;
  cluster: ClusterId;
};

export type Question =
  | {
      id: string;
      step: number;
      kind: "text";
      label: string;
      heading: string;
      sub: string;
      placeholder: string;
      hint?: string;
    }
  | {
      id: string;
      step: number;
      kind: "choice";
      label: string;
      heading: string;
      sub: string;
      options: Option[];
    }
  | {
      id: string;
      step: number;
      kind: "slider";
      label: string;
      heading: string;
      sub: string;
      minLabel: string;
      maxLabel: string;
    };

export type ClusterId =
  | "late-night-creatives"
  | "tech-mystics"
  | "quiet-explorers"
  | "signal-seekers";

export const CLUSTERS: { id: ClusterId; label: string; color: string }[] = [
  { id: "late-night-creatives", label: "Late-night creatives", color: "#A78BFA" },
  { id: "tech-mystics", label: "Tech mystics", color: "#00E5FF" },
  { id: "quiet-explorers", label: "Quiet explorers", color: "#22D3EE" },
  { id: "signal-seekers", label: "Signal seekers", color: "#7C3AED" },
];

export const QUESTIONS: Question[] = [
  {
    id: "name",
    step: 1,
    kind: "text",
    label: "Identifier",
    heading: "What should the engine call you?",
    sub: "Just a handle. The signal already knows the rest.",
    placeholder: "Type a name…",
    hint: "Press DESCEND when ready.",
  },
  {
    id: "wavelength",
    step: 2,
    kind: "choice",
    label: "Wavelength",
    heading: "Pick the frequency that matches your current wavelength.",
    sub: "Choose the one that feels closest — there is no wrong answer.",
    options: [
      { id: "nocturnal", label: "Nocturnal dreamer", cluster: "late-night-creatives" },
      { id: "daylight", label: "Daylight architect", cluster: "tech-mystics" },
      { id: "rebel", label: "Quiet rebel", cluster: "quiet-explorers" },
      { id: "chaotic", label: "Chaotic good", cluster: "signal-seekers" },
    ],
  },
  {
    id: "spark",
    step: 3,
    kind: "choice",
    label: "Ignition",
    heading: "What lights the fuse?",
    sub: "The first thing that fires you up in the morning, or wakes you at 3am.",
    options: [
      { id: "ideas", label: "Ideas — the bigger the stranger", cluster: "tech-mystics" },
      { id: "people", label: "People — every face is a door", cluster: "signal-seekers" },
      { id: "solitude", label: "Solitude — the slow build", cluster: "quiet-explorers" },
      { id: "motion", label: "Motion — keep the body moving", cluster: "late-night-creatives" },
    ],
  },
  {
    id: "energy",
    step: 4,
    kind: "slider",
    label: "Energy field",
    heading: "Where does your energy come from?",
    sub: "Slide between solitude and crowd. Most are somewhere in between.",
    minLabel: "Solo recharge",
    maxLabel: "Crowd surge",
  },
  {
    id: "domain",
    step: 5,
    kind: "choice",
    label: "Domain",
    heading: "Which world keeps calling you back?",
    sub: "If everything else fell away, where would you still go?",
    options: [
      { id: "tech", label: "Code, systems, the hidden grid", cluster: "tech-mystics" },
      { id: "art", label: "Words, sound, image, story", cluster: "late-night-creatives" },
      { id: "nature", label: "Forests, oceans, long walks", cluster: "quiet-explorers" },
      { id: "people-domain", label: "Crews, scenes, late-night talks", cluster: "signal-seekers" },
    ],
  },
  {
    id: "drive",
    step: 6,
    kind: "choice",
    label: "Drive",
    heading: "What are you actually chasing?",
    sub: "Underneath the noise — the real thing.",
    options: [
      { id: "truth", label: "Truth — the cleanest signal", cluster: "tech-mystics" },
      { id: "beauty", label: "Beauty — the moment that stops time", cluster: "late-night-creatives" },
      { id: "freedom", label: "Freedom — room to breathe and break", cluster: "quiet-explorers" },
      { id: "connection", label: "Connection — the shared frequency", cluster: "signal-seekers" },
    ],
  },
  {
    id: "signal-word",
    step: 7,
    kind: "text",
    label: "Imprint",
    heading: "One word for your current state.",
    sub: "First word that arrived. Don't edit. The engine reads the impulse.",
    placeholder: "drift…",
    hint: "Final layer. Press REVEAL.",
  },
];
