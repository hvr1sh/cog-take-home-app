/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Radius is overridden (not extended) so `rounded-*` resolves to 0 everywhere.
    // Sharp edges are a load-bearing part of this design system, so we enforce it
    // at the token layer rather than relying on every call site to omit the class.
    borderRadius: {
      none: '0px',
      sm: '0px',
      DEFAULT: '0px',
      md: '0px',
      lg: '0px',
      xl: '0px',
      '2xl': '0px',
      '3xl': '0px',
      full: '0px',
    },
    extend: {
      colors: {
        background: '#0A0A0A',
        foreground: '#FAFAFA',
        muted: '#1A1A1A',
        'muted-foreground': '#7D7D7D',
        accent: '#FF3D00',
        'accent-foreground': '#0A0A0A',
        border: '#262626',
        'border-hover': '#404040',
        input: '#1A1A1A',
        card: '#0F0F0F',
        'card-foreground': '#FAFAFA',
        ring: '#FF3D00',

        // Status hues, desaturated to sit inside the monochrome + vermillion
        // palette. `critical` intentionally reuses the accent: the system
        // describes vermillion as urgent, so urgency and emphasis share a color.
        success: '#6B9E78',
        warning: '#C9A227',
        critical: '#FF3D00',
      },
      fontFamily: {
        sans: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
        // Reserved for pull quotes / testimonials. Nothing in this app uses it
        // yet, so the webfont is deliberately NOT loaded in index.html — add the
        // Playfair Display <link> back if you introduce a quote surface.
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      // Display sizes ship with their tracking and leading baked in, so the
      // extreme-scale-contrast rule is the default rather than a thing to remember.
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.6' }],
        lg: ['1.125rem', { lineHeight: '1.6' }],
        xl: ['1.25rem', { lineHeight: '1.4', letterSpacing: '-0.01em' }],
        '2xl': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.02em' }],
        '3xl': ['2rem', { lineHeight: '1.25', letterSpacing: '-0.03em' }],
        '4xl': ['2.5rem', { lineHeight: '1.1', letterSpacing: '-0.04em' }],
        '5xl': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.04em' }],
        '6xl': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.05em' }],
        '7xl': ['6rem', { lineHeight: '1', letterSpacing: '-0.06em' }],
        '8xl': ['8rem', { lineHeight: '1', letterSpacing: '-0.06em' }],
        '9xl': ['10rem', { lineHeight: '1', letterSpacing: '-0.06em' }],
      },
      letterSpacing: {
        tighter: '-0.06em',
        tight: '-0.04em',
        normal: '-0.01em',
        wide: '0.05em',
        wider: '0.1em',
        widest: '0.2em',
      },
      lineHeight: {
        none: '1',
        tight: '1.1',
        snug: '1.25',
        normal: '1.6',
        relaxed: '1.75',
      },
      borderWidth: {
        DEFAULT: '1px',
        thick: '2px',
      },
      transitionTimingFunction: {
        // Fast-out, crisp stop. No bounce, no overshoot.
        crisp: 'cubic-bezier(0.25, 0, 0, 1)',
      },
      transitionDuration: {
        150: '150ms',
        200: '200ms',
        500: '500ms',
      },
      backgroundImage: {
        noise:
          'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        // Indeterminate progress sweep, used in place of a circular spinner.
        loading: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(400%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 500ms cubic-bezier(0.25, 0, 0, 1) both',
        loading: 'loading 1.1s cubic-bezier(0.25, 0, 0, 1) infinite',
      },
    },
  },
  plugins: [],
}
