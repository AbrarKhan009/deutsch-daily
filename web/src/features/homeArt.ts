const p: Record<string,string> = {news:'M4 10V6Q4 4 6 4H20V18Q20 21 17 21H5Q2 21 2 18V10H6V18M9 9H16M9 13H16M9 17H13',bookmarks:'M12 2.5 15 9l7 .8-5.2 4.9 1.4 7L12 18l-6.2 3.7 1.4-7L2 9.8 9 9Z',back:'M20 12H4M11 5l-7 7 7 7',
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',words:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',grammar:'M3 19 8 5H10L15 19M5 14H13M15 10H22M18.5 10V19',
practice:'M14 2 4 14H11L10 22 21 9H13Z',quizhub:'M14 2 4 14H11L10 22 21 9H13Z',me:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7Z',
saved:'M5 3H19V21L12 16 5 21Z',hotel:'M3 19H21M5 16Q5 8 12 8T19 16ZM12 8V5M10 5H14',wrong:'M12 7V13M12 17v.3M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',talk:'M4 4H20Q22 4 22 7V14Q22 17 19 17H10L5 21V17Q2 17 2 14V7Q2 4 4 4ZM7 10v1m5-1v1m5-1v1',
reading:'M5 3H19V21H5ZM9 8H15M9 12H15M9 16H13',exam:'M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5M22 9v8',games:'M8 6h8q4 0 5 6l1 5q0 5-6-1H8q-6 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1v.2m3-3v.2',
library:'M4 4v16M9 4v16M14 5l5 15M3 16h7',dict:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',review:'M4 10a8 8 0 1 1 1 7M4 4v6h6M12 8v5l3 2',
settings:'M3 6H14M19 6h2M3 12H6M11 12h10M3 18h10M18 18h3M19 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M11 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
badges:'M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17',
whatsnew:'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',next:'M9 5l7 7-7 7',arrow:'M3 12H21M14 5l7 7-7 7',down:'M5 9l7 7 7-7',tick:'M4 13l5 5L20 6',extras:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'
}
export const ico=(k:string)=>'<svg aria-hidden="true" class="i55" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(p[k]||p.words)+'"/></svg>'
export function objects(i: number){
 return '<svg aria-hidden="true" viewBox="0 0 64 64">'+[
 '<g transform="rotate(-12 32 32)"><rect x="7" y="12" width="36" height="43" rx="6" fill="#264eac"/><rect x="9" y="7" width="36" height="43" rx="6" fill="#5a90ff"/><path d="M16 8v41M20 15h18" stroke="#214491" stroke-width="3"/></g><rect x="27" y="22" width="32" height="35" rx="5" fill="#ffd85f"/><text x="32" y="45" font-size="16" font-weight="800" fill="#27304c">Ä</text>',
 '<path d="M7 17Q18 7 32 15Q46 7 57 17V55Q45 50 32 58Q19 50 7 55" fill="#6038c3"/><path d="M6 12Q18 6 32 13Q46 6 58 12V49Q43 44 32 51Q19 45 6 49" fill="#c2afff"/><path d="M32 13v38M12 21l13 1M12 28l13 1M12 35l13 1M39 22l13-1M39 29l13-1" stroke="#6b49ce" stroke-width="3"/><path d="M44 9h8v28l-4-4-4 4" fill="#ff735d"/>',
 '<path fill="#f35f48" d="M4 20Q5 7 22 7H37Q51 7 51 24T35 42H23L10 51l2-12Q4 36 4 20"/><path fill="#ffb057" d="M23 39Q23 25 36 25H48Q61 25 61 39T52 52L54 61 42 54H37Q23 54 23 39"/><path d="M32 38h3m5 0h3m5 0h3M14 20h22" stroke="#fff" stroke-width="4"/>',
 '<rect x="15" y="10" width="35" height="45" rx="4" fill="#3ba8a1"/><path d="M21 19h23M21 26h17M21 33h14" stroke="#e5ffec" stroke-width="3"/><path d="M7 42V31a25 25 0 0 1 50 0V42" stroke="#1b4578" stroke-width="5" fill="none"/><rect x="2" y="33" width="15" height="21" rx="6" fill="#437dee"/><rect x="47" y="33" width="15" height="21" rx="6" fill="#437dee"/>',
 '<path d="M8 25Q10 14 21 14H44Q55 14 57 25L62 47Q60 60 49 53L40 44H24L15 53Q3 60 2 47Z" fill="#147261"/><path d="M8 22Q10 11 21 11H44Q55 11 57 22L61 43Q60 54 50 49L40 39H24L15 49Q4 54 3 43Z" fill="#4fcba0"/><path d="M13 26H27M20 19V33" stroke="#193954" stroke-width="5"/><circle cx="42" cy="29" r="4" fill="#fff"/><circle cx="50" cy="21" r="4" fill="#ffe063"/>',
 '<rect x="9" y="8" width="41" height="50" rx="5" fill="#d27826"/><rect x="13" y="11" width="33" height="42" rx="3" fill="#fff1ce"/><rect x="21" y="4" width="17" height="10" rx="3" fill="#ffb132"/><path stroke="#267e70" stroke-width="3" fill="none" d="M18 22l4 4 6-7m-10 15 4 4 6-7"/><path stroke="#cf8440" stroke-width="3" d="M31 24h10m-10 12h10"/><path d="M34 50l20-29 6 5-21 29-8 3Z" fill="#f45842"/>'
 ][i]+'</svg>'
}
