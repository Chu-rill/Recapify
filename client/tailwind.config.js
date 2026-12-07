/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    // Breakpoints in em follow the reader's browser text size: someone who sets
    // 200% text gets the phone layout on a laptop instead of an overflowing one.
    // At the default 16px they match Tailwind's 640/768/1024/1280/1536px.
    screens: {
      sm: '40em',
      md: '48em',
      lg: '64em',
      xl: '80em',
      '2xl': '96em',
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '1.25rem',
        sm: '1.5rem',
        lg: '2rem',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Cabin', 'Cabin Fallback', 'sans-serif'],
      },
      // Type roles, named by job. One family (Cabin); hierarchy from size, weight and space.
      fontSize: {
        display: ['clamp(3rem, 1.8rem + 4.2vw, 4.5rem)', { lineHeight: '1.04', letterSpacing: '-0.03em' }],
        title: ['clamp(1.875rem, 1.45rem + 1.4vw, 2.25rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        page: ['clamp(2.25rem, 1.7rem + 1.8vw, 2.75rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        panel: ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.015em' }],
        section: ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.015em' }],
        entry: ['1.125rem', { lineHeight: '1.35' }],
        lead: ['1.25rem', { lineHeight: '1.55' }],
        read: ['1.0625rem', { lineHeight: '1.7' }],
        body: ['1rem', { lineHeight: '1.6' }],
        meta: ['0.875rem', { lineHeight: '1.45' }],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        edition: {
          DEFAULT: 'hsl(var(--edition))',
          ink: 'hsl(var(--edition-ink))',
          text: 'hsl(var(--edition-text))',
        },
        listen: {
          DEFAULT: 'hsl(var(--listen))',
          ink: 'hsl(var(--listen-ink))',
          text: 'hsl(var(--listen-text))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          1: 'hsl(var(--chart-1))',
          2: 'hsl(var(--chart-2))',
          3: 'hsl(var(--chart-3))',
          4: 'hsl(var(--chart-4))',
          5: 'hsl(var(--chart-5))',
        },
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    // `touch:` applies on coarse pointers (phones, tablets), where controls grow to 44px.
    ({ addVariant }) => addVariant('touch', '@media (pointer: coarse)'),
  ],
};
