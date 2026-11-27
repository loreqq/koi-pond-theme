import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Pixel-mosaic pond: pale jade shallows by day, deep pond water by night; koi orange as the accent.
const { theme, problems } = makeColors({
  label: 'Koi Pond',
  roles: { accent: '#e0662a', danger: '#c23a3a', success: '#3f8a5c', warning: '#c08a1e', pro: '#3f7f9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dcecea',
        'surface-1': '#e6f2f0',
        'surface-2': '#f1f8f6',
        'text-primary': '#14261f',
        'text-secondary': '#34483f',
        'text-muted': '#4f6259',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1a18',
        'surface-1': '#13231f',
        'surface-2': '#192c27',
        'surface-3': '#1f332e',
        'text-primary': '#e6f0ec',
        'text-secondary': '#bfd0c9',
        'text-muted': '#94a8a0',
      },
    },
  },
})


const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'koi-pond', glass: false },
  overrideColorScheme: 'light',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Pixel-mosaic koi swimming through a pond, leaving rippling wakes among lily pads" isInteractive />
  })
}
