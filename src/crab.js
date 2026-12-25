// The Rustractive crab. The home page and the browser tab's icon both come from this one drawing.
const drawing = `<defs>
<linearGradient id="shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a63"/><stop offset="1" stop-color="#f2553a"/></linearGradient>
<clipPath id="body"><path d="M108 226C108 138 178 96 260 96s152 42 152 130c0 46-66 72-152 72s-152-26-152-72z"/></clipPath>
</defs>
<g fill="none" stroke="#c93e28" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">
<path d="M136 236L74 246 48 312M150 262L102 280 88 324M178 282L146 302 138 328"/>
<path d="M384 236L446 246 472 312M370 262L418 280 432 324M342 282L374 302 382 328"/>
<path d="M136 184C96 176 78 152 82 118M384 184C424 176 442 152 438 118" stroke-width="22"/>
</g>
<g fill="url(#shell)">
<path d="M88 134C36 128 16 82 40 36c8 26 22 38 44 40C82 54 94 30 118 22c24 40 18 100-30 112z"/>
<path d="M432 134c52-6 72-52 48-98-8 26-22 38-44 40 2-22-10-46-34-54-24 40-18 100 30 112z"/>
</g>
<g stroke="#c93e28" stroke-width="12" stroke-linecap="round"><path d="M222 108V72M298 108V72"/></g>
<path d="M108 226C108 138 178 96 260 96s152 42 152 130c0 46-66 72-152 72s-152-26-152-72z" fill="url(#shell)"/>
<g clip-path="url(#body)"><path d="M90 236c80 44 270 44 344-6v90H90z" fill="#d9452e"/><path d="M146 172c18-32 56-52 100-54" fill="none" stroke="#ffc0a6" stroke-width="10" stroke-linecap="round"/></g>
<circle cx="222" cy="62" r="25" fill="#fff"/><circle cx="298" cy="62" r="25" fill="#fff"/>
<circle cx="227" cy="65" r="12" fill="#0b2b30"/><circle cx="293" cy="65" r="12" fill="#0b2b30"/>
<circle cx="231" cy="60" r="4" fill="#fff"/><circle cx="297" cy="60" r="4" fill="#fff"/>
<path d="M226 204c18 20 50 20 68 0" fill="none" stroke="#7c1f12" stroke-width="8" stroke-linecap="round"/>
`;

export const crab = `<svg class="crab" viewBox="0 0 520 360" role="img" aria-label="A coral-coloured crab on the sea floor">
<ellipse cx="262" cy="326" rx="214" ry="17" fill="#063f45"/>
${drawing}</svg>`;

/** `npm run build` writes this to favicon.svg. The circles outline the eyes, which are white too. */
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 488">
<rect width="488" height="488" rx="107" fill="#fff"/>
<g transform="translate(-16 69)">
<g fill="#c93e28"><circle cx="222" cy="62" r="32"/><circle cx="298" cy="62" r="32"/></g>
${drawing}</g>
</svg>
`;
