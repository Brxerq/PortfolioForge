import type { ReactNode } from 'react';
import {
  FaBehance,
  FaCodepen,
  FaDev,
  FaDribbble,
  FaGithub,
  FaGitlab,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaMastodon,
  FaMedium,
  FaRss,
  FaStackOverflow,
  FaYoutube
} from 'react-icons/fa';
import {
  FaBitbucket,
  FaCalendar,
  FaDiscord,
  FaFacebook,
  FaFigma,
  FaHashnode,
  FaKaggle,
  FaNpm,
  FaOrcid,
  FaPatreon,
  FaPhone,
  FaPinterest,
  FaProductHunt,
  FaReddit,
  FaResearchgate,
  FaSoundcloud,
  FaSpotify,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaTwitch,
  FaVimeo,
  FaWhatsapp,
  FaXTwitter
} from 'react-icons/fa6';
import { FiMail } from 'react-icons/fi';
import type { SocialKind } from '@portfolioforge/schema';
import type { ShellStrings } from '../shell-strings';

/** Hugging Face has no icon in react-icons 4, so this is its smiling face, drawn small. */
function HuggingFaceIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden
    >
      <circle cx="12" cy="11" r="8" />
      <circle cx="9" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <path d="M8.5 13.2c1 1.4 2.1 2 3.5 2s2.5-.6 3.5-2" />
      <path d="M4.5 16.5c-.6 1.2-.4 2.6.8 3.2M19.5 16.5c.6 1.2.4 2.6-.8 3.2" />
    </svg>
  );
}

/** Icon and name for each social kind. A kind without its own icon (Bluesky) gets the globe. */
const SOCIALS: Record<SocialKind, [title: string, icon: ReactNode]> = {
  github: ['GitHub', <FaGithub key="i" />],
  gitlab: ['GitLab', <FaGitlab key="i" />],
  linkedin: ['LinkedIn', <FaLinkedin key="i" />],
  x: ['X', <FaXTwitter key="i" />],
  bluesky: ['Bluesky', <FaGlobe key="i" />],
  mastodon: ['Mastodon', <FaMastodon key="i" />],
  instagram: ['Instagram', <FaInstagram key="i" />],
  youtube: ['YouTube', <FaYoutube key="i" />],
  dribbble: ['Dribbble', <FaDribbble key="i" />],
  behance: ['Behance', <FaBehance key="i" />],
  codepen: ['CodePen', <FaCodepen key="i" />],
  stackoverflow: ['Stack Overflow', <FaStackOverflow key="i" />],
  medium: ['Medium', <FaMedium key="i" />],
  devto: ['DEV', <FaDev key="i" />],
  huggingface: ['Hugging Face', <HuggingFaceIcon key="i" />],
  website: ['Website', <FaGlobe key="i" />],
  email: ['Email', <FiMail key="i" />],
  rss: ['RSS', <FaRss key="i" />],
  facebook: ['Facebook', <FaFacebook key="i" />],
  threads: ['Threads', <FaThreads key="i" />],
  tiktok: ['TikTok', <FaTiktok key="i" />],
  twitch: ['Twitch', <FaTwitch key="i" />],
  discord: ['Discord', <FaDiscord key="i" />],
  telegram: ['Telegram', <FaTelegram key="i" />],
  whatsapp: ['WhatsApp', <FaWhatsapp key="i" />],
  reddit: ['Reddit', <FaReddit key="i" />],
  pinterest: ['Pinterest', <FaPinterest key="i" />],
  spotify: ['Spotify', <FaSpotify key="i" />],
  soundcloud: ['SoundCloud', <FaSoundcloud key="i" />],
  vimeo: ['Vimeo', <FaVimeo key="i" />],
  figma: ['Figma', <FaFigma key="i" />],
  kaggle: ['Kaggle', <FaKaggle key="i" />],
  npm: ['npm', <FaNpm key="i" />],
  bitbucket: ['Bitbucket', <FaBitbucket key="i" />],
  hashnode: ['Hashnode', <FaHashnode key="i" />],
  producthunt: ['Product Hunt', <FaProductHunt key="i" />],
  researchgate: ['ResearchGate', <FaResearchgate key="i" />],
  orcid: ['ORCID', <FaOrcid key="i" />],
  patreon: ['Patreon', <FaPatreon key="i" />],
  phone: ['Phone', <FaPhone key="i" />],
  calendar: ['Book a call', <FaCalendar key="i" />]
};

export const socialTitle = (kind: SocialKind) => SOCIALS[kind][0];
export const socialIcon = (kind: SocialKind) => SOCIALS[kind][1];

/** A social link's name in the site's language; brand names stay as they are. */
export const socialLabel = (s: ShellStrings, kind: SocialKind) =>
  (s.socials as Record<string, string>)[kind] ?? socialTitle(kind);
