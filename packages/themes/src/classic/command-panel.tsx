'use client';
import { Command } from 'cmdk';
import {
  BotIcon,
  BriefcaseBusinessIcon,
  FolderGit2Icon,
  GlobeIcon,
  GraduationCapIcon,
  HashIcon,
  HomeIcon,
  LayersIcon,
  MailIcon,
  MessageSquareQuoteIcon,
  MoonStarIcon,
  type LucideIcon,
  SearchIcon,
  SunMediumIcon,
  CodeXmlIcon,
  PaletteIcon
} from 'lucide-react';
import { useContext } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import { cn } from './cn';
import type { CommandMenuProps, CommandMenuSkin } from './command-menu';
import { modeSwitch } from './lens-switch';
import { setMode } from './mode';
import { socialLabel, useStrings } from './strings';
import { applyTheme, useActiveTheme, VisitorThemes } from './theme-switch';

const PAGE_LINKS = [{ title: 'Home', href: '#main', shortcut: 'GH', icon: HomeIcon, external: false }];

/** The icon beside a section's link; a kind without one gets the hash. */
const SECTION_ICONS: Partial<Record<SectionKind, LucideIcon>> = {
  experience: BriefcaseBusinessIcon,
  clients: GlobeIcon,
  testimonials: MessageSquareQuoteIcon,
  projects: FolderGit2Icon,
  'open-source': CodeXmlIcon,
  showcase: BotIcon,
  skills: LayersIcon,
  education: GraduationCapIcon,
  contact: MailIcon
};

/** The open command menu (cmdk), loaded on the first open by CommandMenu. */
export default function CommandPanel({
  s,
  sections,
  socials,
  showMode,
  go,
  close
}: Required<Pick<CommandMenuProps, 'sections' | 'socials' | 'showMode'>> & {
  s: CommandMenuSkin;
  go: (href: string, openInNewTab?: boolean) => void;
  close: () => void;
}) {
  const t = useStrings();
  const iconClass = cn('size-4', s.icon);
  // The page's other themes (look.visitorThemes), so a visitor can go to each one and back by keyboard.
  const themes = useContext(VisitorThemes);
  const active = useActiveTheme(themes[0]?.id ?? '');
  return (
    <Command label={t.commandMenu} className="flex flex-col outline-none">
      <div className={s.inputRow}>
        <SearchIcon className="size-4 opacity-50" />
        <Command.Input autoFocus placeholder={t.searchPlaceholder} className={s.input} />
      </div>
      <Command.List className={s.list}>
        <Command.Empty className={s.empty}>{t.noResults}</Command.Empty>

        <Command.Group heading={t.pages} className={s.group}>
          {PAGE_LINKS.map((link) => (
            <CommandItem className={s.item} key={link.href + link.title} onSelect={() => go(link.href, link.external)}>
              <link.icon className={iconClass} />
              <span>{t.home}</span>
              {link.shortcut ? (
                <span className="ms-auto font-mono text-xs text-muted-foreground">{link.shortcut}</span>
              ) : null}
            </CommandItem>
          ))}
        </Command.Group>

        {themes.length > 1 ? (
          <Command.Group heading={t.themes} className={s.group}>
            {themes
              .filter((theme) => theme.id !== active)
              .map((theme) => (
                <CommandItem
                  className={s.item}
                  key={theme.id}
                  // The id too, so "forge" finds Midnight.
                  keywords={[theme.id]}
                  onSelect={() => {
                    close();
                    applyTheme(theme.id);
                  }}
                >
                  <PaletteIcon className={iconClass} />
                  <span>{theme.label}</span>
                </CommandItem>
              ))}
          </Command.Group>
        ) : null}

        <Command.Group heading={t.onThisSite} className={s.group}>
          {sections.map((link) => {
            const Icon = SECTION_ICONS[link.kind] ?? HashIcon;
            return (
              <CommandItem className={s.item} key={link.href} onSelect={() => go(link.href)}>
                <Icon className={iconClass} />
                <span>{link.title}</span>
              </CommandItem>
            );
          })}
        </Command.Group>

        <Command.Group heading={t.social} className={s.group}>
          {socials.map((item) => (
            <CommandItem className={s.item} key={item.href} onSelect={() => go(item.href, item.kind !== 'email')}>
              <span className={iconClass}>↗</span>
              <span>{socialLabel(t, item.kind)}</span>
            </CommandItem>
          ))}
        </Command.Group>

        {showMode ? (
          <Command.Group heading={t.mode} className={s.group}>
            <CommandItem
              className={s.item}
              onSelect={() => {
                close();
                // Unset: the lens in every theme, as this menu always did.
                void modeSwitch(() => setMode('light'));
              }}
            >
              <SunMediumIcon className={iconClass} />
              <span>{t.light}</span>
            </CommandItem>
            <CommandItem
              className={s.item}
              onSelect={() => {
                close();
                void modeSwitch(() => setMode('dark'));
              }}
            >
              <MoonStarIcon className={iconClass} />
              <span>{t.dark}</span>
            </CommandItem>
          </Command.Group>
        ) : null}
      </Command.List>
      <div className={s.footer}>
        <span>{t.navigate}</span>
        <span>{t.enterToSelect}</span>
      </div>
    </Command>
  );
}

function CommandItem({
  children,
  onSelect,
  keywords,
  className
}: {
  children: React.ReactNode;
  onSelect: () => void;
  keywords?: string[];
  className: string;
}) {
  return (
    <Command.Item onSelect={onSelect} keywords={keywords} className={className}>
      {children}
    </Command.Item>
  );
}
