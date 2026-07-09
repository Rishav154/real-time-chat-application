import { createTheme } from '@mui/material/styles';

const getTheme = (mode) =>
  createTheme({
    palette: {
      mode: mode || 'light',
      primary: {
        main: mode === 'dark' ? '#818cf8' : '#4f46e5', // Indigo
        light: mode === 'dark' ? '#a5b4fc' : '#6366f1',
        dark: mode === 'dark' ? '#4f46e5' : '#3730a3',
        contrastText: '#ffffff',
      },
      secondary: {
        main: mode === 'dark' ? '#2dd4bf' : '#0d9488', // Mint / Teal
        light: mode === 'dark' ? '#5eead4' : '#14b8a6',
        dark: mode === 'dark' ? '#0d9488' : '#0f766e',
        contrastText: '#ffffff',
      },
      error: {
        main: '#ef4444',
      },
      warning: {
        main: '#f59e0b',
      },
      success: {
        main: '#10b981',
      },
      background: {
        default: mode === 'dark' ? '#090d16' : '#f8fafc',   // Canvas background
        paper: mode === 'dark' ? '#111827' : '#ffffff',     // Sidebar, panels, cards
      },
      text: {
        primary: mode === 'dark' ? '#f8fafc' : '#0f172a',   // Main headings & text
        secondary: mode === 'dark' ? '#94a3b8' : '#64748b', // Subheadings, labels
      },
      divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
    },
    typography: {
      fontFamily: "'Plus Jakarta Sans', 'Inter', 'Segoe UI', sans-serif",
      h4: { fontWeight: 800, letterSpacing: '-0.8px' },
      h5: { fontWeight: 800, letterSpacing: '-0.5px' },
      h6: { fontWeight: 700, letterSpacing: '-0.3px' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.8px', textTransform: 'uppercase' },
      body1: { lineHeight: 1.6 },
      body2: { lineHeight: 1.55, fontSize: '0.875rem' },
      caption: { fontSize: '0.7rem', letterSpacing: '0.2px' },
      button: { textTransform: 'none', fontWeight: 700, letterSpacing: '0.3px' },
    },
    shape: {
      borderRadius: 14,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: `
          ::-webkit-scrollbar { width: 5px; height: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { 
            background: ${mode === 'dark' ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.2)'}; 
            border-radius: 10px; 
          }
          ::-webkit-scrollbar-thumb:hover { 
            background: ${mode === 'dark' ? 'rgba(129, 140, 248, 0.4)' : 'rgba(79, 70, 229, 0.4)'}; 
          }
          *, *::before, *::after { transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease; }
          * { -webkit-tap-highlight-color: transparent; }
        `,
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            padding: '10px 22px',
            fontWeight: 700,
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          },
          containedPrimary: {
            background: mode === 'dark'
              ? 'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)'
              : 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
            boxShadow: mode === 'dark'
              ? '0 4px 20px rgba(129, 140, 248, 0.25)'
              : '0 4px 20px rgba(79, 70, 229, 0.25)',
            color: '#ffffff',
            '&:hover': {
              background: mode === 'dark'
                ? 'linear-gradient(135deg, #a5b4fc 0%, #818cf8 100%)'
                : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              boxShadow: mode === 'dark'
                ? '0 8px 28px rgba(129, 140, 248, 0.4)'
                : '0 8px 28px rgba(79, 70, 229, 0.4)',
              transform: 'translateY(-2px)',
            },
            '&:active': { transform: 'translateY(0)' },
          },
          outlinedPrimary: {
            borderColor: mode === 'dark' ? 'rgba(129, 140, 248, 0.4)' : 'rgba(79, 70, 229, 0.4)',
            color: mode === 'dark' ? '#818cf8' : '#4f46e5',
            '&:hover': {
              borderColor: mode === 'dark' ? '#818cf8' : '#4f46e5',
              backgroundColor: mode === 'dark' ? 'rgba(129, 140, 248, 0.06)' : 'rgba(79, 70, 229, 0.06)',
              transform: 'translateY(-1px)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 10,
              backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
              transition: 'all 0.25s ease',
              '& fieldset': { 
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)' 
              },
              '&:hover fieldset': { 
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(15, 23, 42, 0.25)' 
              },
              '&.Mui-focused fieldset': {
                borderColor: mode === 'dark' ? '#818cf8' : '#4f46e5',
                borderWidth: '1.5px',
                boxShadow: mode === 'dark'
                  ? '0 0 0 4px rgba(129, 140, 248, 0.15)'
                  : '0 0 0 4px rgba(79, 70, 229, 0.15)',
              },
            },
            '& .MuiInputLabel-root': { 
              color: mode === 'dark' ? '#94a3b8' : '#64748b' 
            },
            '& .MuiInputLabel-root.Mui-focused': { 
              color: mode === 'dark' ? '#818cf8' : '#4f46e5' 
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: mode === 'dark' ? '#111827' : '#ffffff',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: mode === 'dark' ? '#1f2937' : '#ffffff',
            border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: 16,
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.3)',
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 48,
            fontWeight: 700,
            fontSize: '0.8rem',
            color: mode === 'dark' ? '#94a3b8' : '#64748b',
            '&.Mui-selected': { 
              color: mode === 'dark' ? '#818cf8' : '#4f46e5' 
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            height: 3,
            borderRadius: '3px 3px 0 0',
            background: mode === 'dark'
              ? 'linear-gradient(90deg, #818cf8, #2dd4bf)'
              : 'linear-gradient(90deg, #4f46e5, #0d9488)',
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: mode === 'dark' ? '#2dd4bf' : '#0d9488',
              '& + .MuiSwitch-track': { 
                backgroundColor: mode === 'dark' ? '#2dd4bf' : '#0d9488' 
              },
            },
          },
        },
      },
    },
  });

export default getTheme;
