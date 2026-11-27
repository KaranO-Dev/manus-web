/*
  The credit in the browser's console, for whoever opens it, as karano.me prints its own (its lib/console-credit.ts):
  the KO tile, then who made MANUS and where the full credits are. It rides in the <head> (app/layout.tsx), so it
  runs before anything else can log and is the console's first line. Deliberately console.log, never warn or
  error: an audit counts those as problems. The tile is MANUS's vermilion with black letters, so it reads on a
  light or a dark console.
*/

// karano.me's monogram on its tile, a character per cell: # is ink, a space the tile. Each cell is painted as a
// coloured space rather than drawn with a block character, whose glyph stops short of the line in most console
// fonts and would leave stripes
const MARK = [
  "                                    ",
  "   ######  ######     #######       ",
  "   ######  ######   ###########     ",
  "   ###### ######   #############    ",
  "   ###### #####    #####   ######   ",
  "   ###########     #####   ######   ",
  "   ###########    ######   ######   ",
  "   ############   ######   ######   ",
  "   ############    #####   ######   ",
  "   ###### ######   #####   ######   ",
  "   ######  #####   #############    ",
  "   ######  ######   ###########     ",
  "   ######  ######     #######       ",
  "                                    ",
];

const TILE = "#ff3b2f";
const text = `%c\n%c MANUS ${process.env.NEXT_PUBLIC_MANUS_VERSION} %c Karan Oroumchi, UI/UX engineer %c\nPinch the light to play\n\nDesign and code: Karan Oroumchi\nhello@karano.me\nCredits: `;
const foot = "/humans.txt\n\n© Karan Oroumchi. All rights reserved.";

// Each run of cells is one %c segment, and each line break one of its own, unstyled. Every segment reaches a pixel
// past its box on all sides (padding, cancelled by a negative margin), which closes the hairlines a console leaves
// between rows and between runs
/** Runs before the first paint, inlined in <head> */
export const CONSOLE_CREDIT = `try{var t="${TILE}",f="",s=[];${JSON.stringify(MARK)}.forEach(function(r){r.replace(/#+| +/g,function(m){f+="%c"+m.replace(/#/g," ");s.push("padding:1px;margin:-1px;background:"+(m[0]=="#"?"#000":t))});f+="%c\\n";s.push("")});console.log.apply(console,[f+${JSON.stringify(text)}+location.origin+${JSON.stringify(foot)}].concat(s,["","background:"+t+";color:#000;font-weight:800;padding:3px 8px","background:#000;color:#fff;font-weight:600;padding:3px 8px","line-height:1.5"]))}catch(e){}`;
