import type { GameManifest } from '@sdk';

export const manifest: GameManifest = {
  id: 'shabda-sagara',
  version: '2.4.0',
  title: { sa: 'शब्दसागरः', iast: 'Śabdasāgaraḥ', en: 'Ocean of Words' },
  tagline: 'Seven prompts. The rarer your word, the deeper you dive',
  description: 'Seven prompts a day. Any real word that fits scores.',
  kind: 'daily',
  skills: ['shabdakosha', 'kriyapada', 'vibhakti', 'krdanta', 'samasa'],
  levels: [1, 2, 3, 4, 5],
  modes: ['daily', 'endless', 'practice'],
  minutes: 5,
  icon: '🌊',
  hue: 'indigo',
  status: 'beta',
  inspiredBy: 'Krillion',
  howToPlay: ['Type or swipe one word. Press ⏎.', 'Rarer words sink deeper.', 'A refused word costs only time.'],
  // the title screen states the rules and offers mode and level (no automatic help sheet, no ✕ in its own site)
  titleScreen: true,
  firstDay: '2026-12-15',
  // the dive log copies the result card itself (Krillion's "Copy result"); the shell's result screen has no Share
  ownShare: true,
  content: ['vocab', 'shabda', 'dhatu', 'samasa', 'sentences', 'subhashita', 'sandhi'],
  credits: [
    'After Krillion (krillion.io) by kp. No code or data from Krillion is used.',
    'Word lists: Amarakośa knowledge net (University of Hyderabad), Digital Corpus of Sanskrit (O. Hellwig, CC BY 4.0); Monier-Williams, Apte and Śabdakalpadruma consulted for attestation only. See kosha/README.md.',
  ],
};
