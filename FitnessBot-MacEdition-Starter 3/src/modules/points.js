export const Points = {
  gym: 15, cardio: 10, abs: 8,
  outdoor_base: 15, outdoor_full: 20,
  mealprep: 10, macros: 6,
  rest: 5, active: 8, recovery: 5,
  hybrid: parseInt(process.env.HYBRID_BONUS||'10',10),
};
export function resolveCategory(text=''){
  const s=text.toLowerCase();
  if (/#(outdoors|run|bike|walk|hike|paddle|swim|golf|soccer|tennis|basketball|pickleball|volleyball|baseball)\b/.test(s)) return {cat:'outdoor'};
  if (/#(cardio|treadmill|elliptical|stairmaster|rowing|spin|dance)\b/.test(s)) return {cat:'cardio'};
  if (/#(gym|strength|lifting|weights|hiit|circuit|crossfit|boxing)\b/.test(s)) return {cat:'gym'};
  if (/#(abs|core)\b/.test(s)) return {cat:'abs'};
  if (/#mealprep\b/.test(s)) return {cat:'mealprep'};
  if (/#macros\b/.test(s)) return {cat:'macros'};
  if (/#(activerecovery|stretch|mobility|yoga|pilates|barre)\b/.test(s)) return {cat:'active'};
  if (/#rest\b/.test(s)) return {cat:'rest'};
  if (/#(recovery|sauna|coldplunge|icebath|breathwork|meditation)\b/.test(s)) return {cat:'recovery'};
  return null;
}
export function extractMinutes(text=''){
  const s=text.toLowerCase();
  const h=(s.match(/(\d+)\s*(?:h|hr|hour|hours)\b/)||[])[1];
  const m=(s.match(/(\d+)\s*(?:m|min|mins|minute|minutes)\b/)||[])[1];
  let total=0; if(h) total+=parseInt(h,10)*60; if(m) total+=parseInt(m,10); return total||null;
}
export function parseMacros(text=''){
  const s=text.toLowerCase().replace(/[,/]/g,' ');
  const p=(s.match(/\bp\s*[:=]?\s*(\d+)\s*g?\b/)||[])[1];
  const c=(s.match(/\bc\s*[:=]?\s*(\d+)\s*g?\b/)||[])[1];
  const f=(s.match(/\bf\s*[:=]?\s*(\d+)\s*g?\b/)||[])[1];
  if(!p||!c||!f) return null; return {P:+p,C:+c,F:+f,kcal:+p*4+ +c*4+ +f*9};
}