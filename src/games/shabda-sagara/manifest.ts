import type { GameManifest } from '@sdk';

export const manifest: GameManifest = {
  id: 'shabda-sagara',
  version: '1.0.0',
  title: { sa: 'शब्दसागरः', iast: 'Śabdasāgaraḥ', en: 'Ocean of Words' },
  tagline: 'Seven prompts. The rarer your word, the deeper you dive',
  description:
    'A daily dive after Krillion. Each prompt has many right answers; the word everyone knows floats, a rare one sinks you towards Pātāla. Type one Sanskrit word per prompt and see how deep seven answers take you.',
  kind: 'daily',
  skills: ['shabdakosha', 'vibhakti', 'kriyapada', 'krdanta', 'sankhya', 'samasa'],
  levels: [1, 2, 3, 4, 5],
  modes: ['daily', 'endless', 'practice'],
  minutes: 5,
  icon: '🌊',
  hue: 'indigo',
  status: 'beta',
  inspiredBy: 'Krillion',
  howToPlay: [
    'Read the prompt and type ONE Sanskrit word that fits, then ⏎. On the keyboard a vowel tapped after a consonant joins it (k + ā = kā).',
    'Every right answer counts, but a rarer one sinks you deeper: 🫧 10 · 🐚 15 · 🐟 30 · 🪸 60 · 🦪 85 · 💎 100. Skip the first word you think of.',
    'A refused word costs only time, and “not in our lists” does not mean bad Sanskrit. If you are one slip away you are asked “Did you mean …?” — yes counts one tier lower.',
    'When the clock runs out, what you have typed is sent. 💡 hints at an easy answer; ⏭ twice gives the prompt up.',
    'One point is 100 yojanas. After the sea, every 10,000 yojanas is one of the Bhāgavata’s seven lower worlds — the jewel-lit worlds of the nāgas, not the hells. Seven jewels reach Pātāla.',
  ],
  content: ['vocab', 'shabda', 'dhatu', 'samasa', 'sentences', 'subhashita', 'sandhi'],
  credits: ['After Krillion (krillion.io) by kp. No code or data from Krillion is used.'],
};
