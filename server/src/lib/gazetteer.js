const norm = s => s.normalize('NFC').toLowerCase();
// Matches transcript text against place names and spoken aliases in any language.
export const findPlaces = (text, places) => {
  const t = norm(text);
  return places.filter(p => [...(p.names ? Object.values(p.names instanceof Map ? Object.fromEntries(p.names) : p.names) : []), ...(p.aliases || [])]
    .some(a => a && t.includes(norm(a))));
};
