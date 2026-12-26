// Counts visits, chapters started and finished, restored progress and Playground failures, each with an
// invisible image from GoatCounter.
// No script of theirs runs here, there are no cookies, and GoatCounter never receives a learner's code.

/** The site code chosen at goatcounter.com, spelled this way there. Empty switches counting off. */
export const COUNTER = 'rustroactive';
/** Only the published course is counted, not local copies, tests or other people's versions. Change it together with COUNTER. */
export const HOST = 'moeenzarrinfam.github.io';

export const counterUrl = (code) => (code ? `https://${code}.goatcounter.com/count` : null);

export const isCounted = (hostname, code = COUNTER) => Boolean(code) && hostname === HOST;

/** The image that counts one visit or, given an event such as `chapter-finished/ownership`, one of those. */
export function imageUrl(event, unique, code = COUNTER) {
  return `${counterUrl(code)}?${new URLSearchParams({ p: event ?? '/rustractive', ...(event && { e: 'true' }), rnd: unique })}`;
}
