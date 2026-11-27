// Pixel-mosaic koi pond. Every shape is a run of square cells so it reads as tiles.
const CELL = 20

const KOHAKU = [
  '.....www.....',
  '....wwwww....',
  '...wwwwwww...',
  '...wwooowww..',
  '..wwoooooww..',
  'ffwoorroooowf',
  'ffwoorrroowff',
  '.fwooorroowf.',
  '..wwoooooww..',
  '..wwwoooww...',
  '...wwwooww...',
  '...wwwwoww...',
  '....wwooo....',
  '....wwoow....',
  '....wwwww....',
  '.....www.....',
  '.....wow.....',
  '.....www.....',
]
const SHOWA = [
  '.....kkk.....',
  '....kwwwk....',
  '...kwwrrwk...',
  '...wwrrrwk...',
  '..kwwwwwwkk..',
  'ffkwwkkwwwkff',
  'ffwwkkkwwwwff',
  '.fwwwkwwkkwf.',
  '..wwwwwkkkw..',
  '..kkwwwwkww..',
  '...kkwwwww...',
  '...wwwkkww...',
  '....wkkkw....',
  '....wwkww....',
  '....kwwwk....',
  '.....wkw.....',
  '.....kwk.....',
  '.....www.....',
]
const TAIL = ['.....fwf.....', '....ffwff....', '...fff.fff...', '...ff...ff...']

const KOI_COLORS: Record<string, string> = {
  w: '#f4f6f1', o: '#ea7a3c', r: '#d4512b', k: '#2a3034', f: '#ffffff',
}

// All cells of one colour become a single path: far fewer shapes to repaint each frame, and no seams when a koi turns.
function cells(rows: string[], color: (ch: string) => string | undefined, x0 = 0, y0 = 0): string {
  const d = new Map<string, string>()
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row.charAt(x)
      let end = x
      while (row[end + 1] === ch) end++
      if (color(ch) !== undefined) {
        d.set(ch, (d.get(ch) ?? '') + `M${x0 + x * CELL} ${y0 + y * CELL}h${(end - x + 1) * CELL}v${CELL}h${-(end - x + 1) * CELL}z`)
      }
      x = end + 1
    }
  })
  let out = ''
  d.forEach((path, ch) => {
    const op = ch === 'f' ? ' fill-opacity="0.55"' : ''
    out += `<path d="${path}" fill="${color(ch)}"${op}/>`
  })
  return out
}

function koi(body: string[], route: string, dur: number, delay: number): string {
  const w = 13 * CELL
  const tailY = body.length * CELL
  const h = tailY + TAIL.length * CELL
  const paint = (ch: string) => (ch === '.' ? undefined : KOI_COLORS[ch])
  const shade = (ch: string) => (ch === '.' ? undefined : '#0f3a36')
  const fish = cells(body, paint) + `<g class="tail">${cells(TAIL, paint, 0, tailY)}</g>`
  const shadow = cells(body.concat(TAIL), shade)
  // Wake: blocky rings spread from behind the tail while the koi swims; a small bow wave at the head.
  const ring = (cy: number, r: number, d: number) =>
    `<circle cx="${w / 2}" cy="${cy}" r="${r}" class="ripple" style="animation-delay:${d}s"/>`
  // The sprite faces up; rotate(90) turns it to face along the route, which offset-rotate follows.
  return `<g class="swimmer" style="offset-path:path('${route}');animation-duration:${dur}s;animation-delay:${delay}s">
<g transform="scale(0.8) rotate(90) translate(${-w / 2} ${-h / 2})">
${ring(tailY + 70, 80, 0)}${ring(tailY + 70, 80, -2.4)}${ring(10, 45, -1.2)}
<g class="shadow" transform="translate(14 22)">${shadow}</g>${fish}</g></g>`
}

function pad(cx: number, cy: number, r: number, flower: boolean): string {
  const rows: string[] = []
  for (let y = -r; y <= r; y++) {
    let row = ''
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y)
      const notch = x > 0 && Math.abs(y) <= x * 0.35
      if (d > r + 0.3 || notch) row += '.'
      else if (flower && d < 1.6) row += d < 0.8 ? 'y' : 'p'
      else if (d > r - 0.8) row += 'd'
      else row += (x + y) % 3 === 0 ? 'l' : 'g'
    }
    rows.push(row)
  }
  const colors: Record<string, string> = { d: '#3f7d55', g: '#5e9c6c', l: '#7fb886', p: '#e6a6c8', y: '#f3d27a' }
  return `<g class="pad">${cells(rows, ch => colors[ch], cx - r * CELL, cy - r * CELL)}</g>`
}

// A tile of faint squares so the water looks like a mosaic.
function tiles(): string {
  let out = ''
  let seed = 7
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      seed = (seed * 9301 + 49297) % 233280
      const op = ((seed / 233280) * 0.22).toFixed(2)
      out += `<rect x="${x * 40}" y="${y * 40}" width="39" height="39" fill="#ffffff" fill-opacity="${op}"/>`
    }
  }
  return out
}

const ROUTE = 'M1400 200C1700 500 1300 900 900 850C500 800 200 950 150 650C100 350 400 100 800 150C1100 190 1150 0 1400 200Z'
const LAP = 44

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">
<style>
.deep { stop-color: #bcdbd7 }
.shallow { stop-color: #eef6f4 }
.grid { opacity: 1 }
.shadow { opacity: 0.16 }
.ripple { fill: none; stroke: #7fb9b2; stroke-width: 6; stroke-dasharray: 12 8; opacity: 0; transform-box: fill-box; transform-origin: center; animation: ripple 4.8s ease-out infinite }
.pad { opacity: 0.95 }
@media (prefers-color-scheme: dark) {
  .deep { stop-color: #081816 }
  .shallow { stop-color: #17332f }
  .grid { opacity: 0.35 }
  .shadow { opacity: 0.4 }
  .ripple { stroke: #9fd3c9 }
  .pad { opacity: 0.8 }
}
.swimmer { shape-rendering: geometricPrecision; will-change: offset-distance; offset-rotate: auto; animation: swim 40s linear infinite }
.tail { transform-box: fill-box; transform-origin: 50% 0%; animation: tail 1.6s ease-in-out infinite }
@keyframes swim { from { offset-distance: 0% } to { offset-distance: 100% } }
@keyframes tail { 0%, 100% { transform: rotate(-9deg) } 50% { transform: rotate(9deg) } }
@keyframes ripple { 0% { transform: scale(0.3); opacity: 0.55 } 100% { transform: scale(1.7); opacity: 0 } }
</style>
<defs>
<radialGradient id="water" cx="50%" cy="45%" r="70%"><stop offset="0%" class="shallow"/><stop offset="100%" class="deep"/></radialGradient>
<pattern id="mosaic" width="320" height="320" patternUnits="userSpaceOnUse">${tiles()}</pattern>
</defs>
<rect width="1600" height="1000" fill="url(#water)"/>
<rect width="1600" height="1000" fill="url(#mosaic)" class="grid"/>
${pad(60, 420, 4, false)}${pad(1250, 130, 4, true)}${pad(1470, 880, 3, false)}${pad(1580, 990, 4, false)}
// Both koi share one loop round the whole pond, half a lap apart, so they follow each other and never overlap.
${koi(KOHAKU, ROUTE, LAP, 0)}
${koi(SHOWA, ROUTE, LAP, -LAP / 2)}
</svg>`
