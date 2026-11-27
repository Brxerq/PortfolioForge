import { ramp, type Palette } from '../classic/palettes';

/**
 * Paper stocks, in the shape of Classic's palettes (the section kit reads the same variables). Light is the stock,
 * ink near black and one spot colour (the link) for the drop cap and the actions. Dark is deep ink paper, light type
 * and the spot's lighter print. All original to this repo.
 */
export const PAPER_PALETTES: [Palette, ...Palette[]] = [
  {
    id: 'ivory',
    name: 'Ivory',
    source: 'PortfolioForge',
    note: 'Warm white with a near-black ink and a petrol blue spot; night is warm black with paper-white type.',
    accent: ramp('#0b5373', '#f6f4ef', '#141311'),
    light: {
      background: '#f6f4ef',
      foreground: '#161514',
      border: '#d6d2c8',
      muted: '#ece9e1',
      mutedForeground: '#56524b',
      popover: '#fbfaf7',
      popoverForeground: '#161514',
      info: '#7a5200',
      link: '#0b5373',
      linkHover: '#073a51'
    },
    dark: {
      background: '#141311',
      foreground: '#eeebe4',
      border: '#36332e',
      muted: '#1e1c19',
      mutedForeground: '#b5b0a6',
      popover: '#191816',
      popoverForeground: '#eeebe4',
      info: '#e8b75a',
      link: '#8fcbe6',
      linkHover: '#bfe2f2'
    }
  },
  {
    id: 'newsprint',
    name: 'Newsprint',
    source: 'PortfolioForge',
    note: 'Cool grey-white with an ultramarine spot; night is deep ink blue.',
    accent: ramp('#1f34b0', '#f1f2f0', '#0f1422'),
    light: {
      background: '#f1f2f0',
      foreground: '#16181b',
      border: '#cfd2d3',
      muted: '#e6e8e7',
      mutedForeground: '#53585e',
      popover: '#f8f9f8',
      popoverForeground: '#16181b',
      info: '#875800',
      link: '#2337b8',
      linkHover: '#18268a'
    },
    dark: {
      background: '#0f1422',
      foreground: '#e8e6dc',
      border: '#2c344a',
      muted: '#171e30',
      mutedForeground: '#aab0bd',
      popover: '#131a2a',
      popoverForeground: '#e8e6dc',
      info: '#e8b75a',
      link: '#a3b3ff',
      linkHover: '#c9d2ff'
    }
  },
  {
    id: 'bone',
    name: 'Bone',
    source: 'PortfolioForge',
    note: 'Pale yellow-white with a forest green spot; night is green-black.',
    accent: ramp('#2a7543', '#f8f5e1', '#13150f'),
    light: {
      background: '#f8f5e1',
      foreground: '#1c1d14',
      border: '#d8d3b4',
      muted: '#efebd3',
      mutedForeground: '#56563f',
      popover: '#fcfaec',
      popoverForeground: '#1c1d14',
      info: '#875700',
      link: '#1f5d33',
      linkHover: '#143f22'
    },
    dark: {
      background: '#13150f',
      foreground: '#ece8d0',
      border: '#353a2c',
      muted: '#1c1f17',
      mutedForeground: '#b4b298',
      popover: '#171a12',
      popoverForeground: '#ece8d0',
      info: '#e3c06a',
      link: '#93d4a2',
      linkHover: '#bce8c5'
    }
  },
  {
    id: 'kraft',
    name: 'Kraft',
    source: 'PortfolioForge',
    note: 'Light brown with black ink and an oxblood spot; night is a dark brown.',
    accent: ramp('#8c2432', '#e9dcc4', '#1a130e'),
    light: {
      background: '#e9dcc4',
      foreground: '#17120d',
      border: '#c2b090',
      muted: '#e0d1b5',
      mutedForeground: '#4b3f2f',
      popover: '#efe4d0',
      popoverForeground: '#17120d',
      info: '#6f4300',
      link: '#741c28',
      linkHover: '#52131c'
    },
    dark: {
      background: '#1a130e',
      foreground: '#ecdcc0',
      border: '#3f3125',
      muted: '#251b14',
      mutedForeground: '#bdab90',
      popover: '#1f1711',
      popoverForeground: '#ecdcc0',
      info: '#e0a860',
      link: '#f2939e',
      linkHover: '#f7bcc3'
    }
  }
];
