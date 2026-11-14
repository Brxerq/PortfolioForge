import type { Skill } from './types';

/**
 * No AI. Calms what moves by itself, which can distract or upset some visitors: the moving background goes, and
 * lively motion becomes subtle. Visitors who ask for reduced motion already get none; this is for everyone else.
 */
export const fixAccessibility: Skill = {
  id: 'fix-accessibility',
  label: 'Calm the motion',
  scope: 'look',
  needsAi: false,
  run: async (config) => {
    const { look } = config;
    const moving = !!look.style?.canvas && look.style.canvas !== 'none';
    if (!moving && look.motion !== 'lively') throw new Error('Nothing moves by itself on your page.');
    return {
      ...config,
      look: {
        ...look,
        motion: look.motion === 'lively' ? 'subtle' : look.motion,
        ...(moving ? { style: { ...look.style, canvas: 'none' } } : {})
      }
    };
  }
};
