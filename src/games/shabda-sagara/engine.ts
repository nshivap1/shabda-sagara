/**
 * The rules and the word banks: everything the play screens need that reads the platform packs or the kośa pack.
 * Game.tsx imports this module only with `import()`, next to the word lists (`loadKosha`), so the title screen's
 * chunk does not carry the platform's grammar packs (dhatu, vocab, sentences, sandhi, shabda, subhashita, samasa).
 */
export * from './logic';
export { filedUnder, filterMiss, infoSteps, isKoshaId, lexiconSteps, locusOf, romanWords, swipeWords } from './content';
export { warmSteps } from './match';
