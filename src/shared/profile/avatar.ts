import { readJonnaAvatar, renderJonnaAvatar, type JonnaAvatarParts } from './jonnaAvatar';
import {
  peepAccessories,
  peepBeards,
  peepBustOutfits,
  peepExpressions,
  peepHair,
  peepOutfits,
  peepSittingOutfits,
} from './openPeeps';

import { isJsonObject, type JsonValue } from '@/shared/utils/json';

export type AvatarCatalog = 'client' | 'creator';
export type AvatarParts = {
  hair: number;
  skin: number;
  outfit: number;
  accessory: number;
  beard: number;
  expression: number;
};
export type SavedAvatarParts = (AvatarParts & { style?: never }) | JonnaAvatarParts;
export type ProfileAvatarConfig = SavedAvatarParts & { catalog: AvatarCatalog };

export const useOpenPeepsAvatars = process.env.EXPO_PUBLIC_AVATAR_STYLE === 'open-peeps';

// The first choices are ordered for each role. Both roles share every option.
// Saved avatars store indices, so append new entries without moving existing ones.
const preferredHair = {
  client: [
    'Short',
    'ShortCurly',
    'ShortWavy',
    'ShortMessy',
    'ShortVolumed',
    'MediumShort',
    'FlatTop',
    'ShavedSides',
    'Twists',
    'CornRows',
    'MediumLong',
    'Turban',
  ],
  creator: [
    'MediumBangs',
    'Long',
    'LongCurly',
    'Bun',
    'MediumStraight',
    'LongBangs',
    'Bangs',
    'Medium',
    'LongAfro',
    'Afro',
    'BantuKnots',
    'Hijab',
  ],
} as const satisfies Record<AvatarCatalog, readonly (keyof typeof peepHair)[]>;

const preferredOutfits = {
  client: [
    'ShirtPantsBW',
    'RestingBW',
    'BlazerPantsBW',
    'CrossedArmsBW',
    'ShirtBW',
    'BlazerBW',
    'EasingBW',
    'WalkingBW',
    'PolkaDots',
  ],
  creator: [
    'PolkaDots',
    'WalkingBW',
    'BlazerBW',
    'EasingBW',
    'RestingBW',
    'BlazerPantsBW',
    'ShirtBW',
    'CrossedArmsBW',
    'ShirtPantsBW',
  ],
} as const satisfies Record<AvatarCatalog, readonly (keyof typeof peepOutfits)[]>;

const outfitLabels = {
  ShirtPantsBW: 'Button-up and trousers',
  RestingBW: 'Sweater and cuffed jeans',
  BlazerPantsBW: 'Blazer and trousers',
  CrossedArmsBW: 'Crew neck and trousers',
  ShirtBW: 'Button-up and shorts',
  BlazerBW: 'Blazer and shorts',
  EasingBW: 'Jacket and jeans',
  WalkingBW: 'Tee and trousers',
  PolkaDots: 'Polka dot sweater and trousers',
};

const allHair = [
  'Short',
  'ShortCurly',
  'ShortWavy',
  'ShortMessy',
  'ShortVolumed',
  'MediumShort',
  'FlatTop',
  'ShavedSides',
  'Twists',
  'CornRows',
  'MediumLong',
  'Turban',
  'MediumBangs',
  'Long',
  'LongCurly',
  'Bun',
  'MediumStraight',
  'LongBangs',
  'Bangs',
  'Medium',
  'LongAfro',
  'Afro',
  'BantuKnots',
  'Hijab',
  'HatHip',
  'Beanie',
  'Pomp',
  'Bald',
  'BaldSides',
  'BunFancy',
  'ShavedRight',
  'Mohawk',
  'BunCurly',
  'Buns',
  'BaldTop',
  'BangsFilled',
  'Bear',
  'CornRowsFilled',
  'DocBouffant',
  'DocShield',
  'DocSurgery',
  'FlatTopLong',
  'GrayBun',
  'GrayMedium',
  'GrayShort',
  'MediumBangsFilled',
  'MediumShade',
  'MohawkDino',
  'ShavedWavy',
  'ShortScratch',
  'TwistsVolumed',
] as const satisfies readonly (keyof typeof peepHair)[];

const accessories = [
  null,
  'GlassClubmaster',
  'SunglassClubmaster',
  'SunglassWayfarer',
  'GlassRound',
  'GlassButterfly',
  'GlassAviator',
  'Eyepatch',
  'GlassButterflyOutline',
  'GlassRoundThick',
] as const satisfies readonly (keyof typeof peepAccessories | null)[];

const beards = [
  null,
  'FullMedium',
  'Dali',
  'FullMajestic',
  'Goatee',
  'PaintersFilled',
  'Chin',
  'Full',
  'GoateeCircle',
  'GrayFull',
  'Handlebars',
  'Imperial',
  'MajesticHandlebars',
  'MoustacheThin',
  'Painters',
  'Swashbuckler',
  'Yosemite',
] as const satisfies readonly (keyof typeof peepBeards | null)[];

const outfitArt = { ...peepOutfits, ...peepSittingOutfits, ...peepBustOutfits };

const additionalOutfits = [
  'BlazerPantsWB',
  'BlazerWB',
  'CrossedArmsWB',
  'Doc',
  'DocProtectiveClothe',
  'DocStethoscope',
  'EasingWB',
  'PointingFingerBW',
  'PointingFingerWB',
  'RestingWB',
  'RoboDanceBW',
  'RoboDanceOutline',
  'RoboDanceWB',
  'ShirtPantsWB',
  'ShirtWB',
  'WalkingFilled',
  'WalkingWB',
  'Bike',
  'ClosedLegBW',
  'ClosedLegWB',
  'CrossedLegs',
  'HandsBackBW',
  'HandsBackWB',
  'MediumBW',
  'MediumWB',
  'OneLegUpBW',
  'OneLegUpWB',
  'Wheelchair',
  'ArmsCrossed',
  'BlazerBlackTee',
  'ButtonShirt',
  'Coffee',
  'Device',
  'DotJacket',
  'Dress',
  'Explaining',
  'FurJacket',
  'Gaming',
  'Geek',
  'Hoodie',
  'Killer',
  'Paper',
  'PocketShirt',
  'PointingUp',
  'PoloSweater',
  'Selena',
  'Shirt',
  'ShirtCoat',
  'ShirtFilled',
  'SportyShirt',
  'StripedShirt',
  'Sweater',
  'SweaterDots',
  'Thunder',
  'Turtleneck',
  'Whatever',
] as const satisfies readonly (keyof typeof outfitArt)[];

const expressions = [
  'Smile',
  'Angry',
  'Awe',
  'Blank',
  'Calm',
  'CalmNM',
  'Cheeky',
  'CheersNM',
  'Concerned',
  'ConcernedFear',
  'Contempt',
  'Cute',
  'Cyclops',
  'Driven',
  'EatingHappy',
  'Explaining',
  'EyesClosed',
  'Fear',
  'Hectic',
  'LoveGrin',
  'LoveGrinTeeth',
  'Monster',
  'OldAged',
  'Rage',
  'Serious',
  'SmileBig',
  'SmileLol',
  'SmileNM',
  'SmileTeeth',
  'Solemn',
  'Suspicious',
  'Tired',
  'VeryAngry',
] as const satisfies readonly (keyof typeof peepExpressions)[];

function formatOptionName(id: string) {
  return id
    .replace(/BW$/, ' (dark)')
    .replace(/WB$/, ' (light)')
    .replace(/([a-z])([A-Z])/g, '$1 $2');
}

function getCatalog(catalog: AvatarCatalog) {
  const hair = [...new Set([...preferredHair[catalog], ...allHair])];
  const outfits = [...preferredOutfits[catalog], ...additionalOutfits];
  return {
    hair,
    outfits,
    hairLabels: hair.map(formatOptionName),
    outfitLabels: outfits.map((id) =>
      id in outfitLabels ? outfitLabels[id as keyof typeof outfitLabels] : formatOptionName(id),
    ),
  };
}

const catalogs = { client: getCatalog('client'), creator: getCatalog('creator') };

export const avatarSkinTones = [
  'edb98a',
  'd08b5b',
  'ae5d29',
  '614335',
  'ffdbb4',
  'fd9841',
  'f8d25c',
  '9c562e',
] as const;
const accessoryLabels = [
  'None',
  'Browline glasses',
  'Browline sunglasses',
  'Wayfarers',
  'Round glasses',
  'Butterfly frames',
  'Aviator glasses',
  'Eye patch',
  'Butterfly outline glasses',
  'Thick round glasses',
] as const;
const beardLabels = [
  'None',
  'Medium beard',
  'Curled moustache',
  'Full beard',
  'Goatee',
  'Thick moustache',
  'Chin beard',
  'Full rounded beard',
  'Circle goatee',
  'Gray full beard',
  'Handlebar moustache',
  'Imperial moustache',
  'Majestic handlebars',
  'Thin moustache',
  'Painter’s moustache',
  'Swashbuckler beard',
  'Yosemite moustache',
] as const;
const expressionLabels = expressions.map(formatOptionName);
const skinLabels = [
  'Light',
  'Warm',
  'Brown',
  'Deep',
  'Fair',
  'Copper',
  'Golden',
  'Rich brown',
] as const;

export function getAvatarOptions(
  catalog: AvatarCatalog,
  part: keyof AvatarParts,
): readonly string[] {
  switch (part) {
    case 'hair':
      return catalogs[catalog].hairLabels;
    case 'outfit':
      return catalogs[catalog].outfitLabels;
    case 'skin':
      return skinLabels;
    case 'accessory':
      return accessoryLabels;
    case 'beard':
      return beardLabels;
    case 'expression':
      return expressionLabels;
  }
}

export const defaultAvatarParts: AvatarParts = {
  hair: 0,
  skin: 0,
  outfit: 0,
  accessory: 0,
  beard: 0,
  expression: 0,
};

function isPart(value: JsonValue | undefined, count: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < count;
}

export function readAvatarConfig(value: JsonValue | undefined): ProfileAvatarConfig | null {
  if (value === undefined || !isJsonObject(value)) return null;
  const { catalog } = value;
  if (catalog !== 'client' && catalog !== 'creator') return null;
  if (value.style === 'jonna') {
    const parts = readJonnaAvatar(value);
    return parts ? { ...parts, catalog } : null;
  }
  if (value.style !== undefined) return null;
  const { hair, skin, outfit, accessory, beard, expression = 0 } = value;
  if (
    !isPart(hair, getAvatarOptions(catalog, 'hair').length) ||
    !isPart(skin, getAvatarOptions(catalog, 'skin').length) ||
    !isPart(outfit, getAvatarOptions(catalog, 'outfit').length) ||
    !isPart(accessory, getAvatarOptions(catalog, 'accessory').length) ||
    !isPart(beard, getAvatarOptions(catalog, 'beard').length) ||
    !isPart(expression, expressionLabels.length)
  ) {
    return null;
  }
  return { catalog, hair, skin, outfit, accessory, beard, expression };
}

const avatarFrames = {
  portrait: { x: 100, y: -30, size: 720 },
  standing: { x: -1225, y: -120, size: 3270 },
  sitting: { x: -850, y: -120, size: 2700 },
  bike: { x: -1222, y: -170, size: 3700 },
  bust: { x: -350, y: -110, size: 1450 },
} as const;

export function renderAvatar(
  avatar: ProfileAvatarConfig,
  frame: 'portrait' | 'full' | 'head' = 'portrait',
): string {
  if (avatar.style === 'jonna') return renderJonnaAvatar(avatar);
  const { hair, outfits } = catalogs[avatar.catalog];
  const accessory = accessories[avatar.accessory];
  const beard = beards[avatar.beard];
  const skin = '#' + avatarSkinTones[avatar.skin];
  const outfit = outfits[avatar.outfit];
  const fullFrame =
    outfit === 'Bike'
      ? 'bike'
      : outfit in peepSittingOutfits
        ? 'sitting'
        : outfit in peepBustOutfits
          ? 'bust'
          : 'standing';
  const { x, y, size } = avatarFrames[frame === 'full' ? fullFrame : 'portrait'];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}">
    <rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#f4eaf8"/>
    ${frame === 'head' ? '' : outfitArt[outfit]}
    <g transform="translate(225 0)">
      ${peepHair[hair[avatar.hair]].replaceAll('SKIN_TONE', skin)}
      <g transform="translate(159 186)">${peepExpressions[expressions[avatar.expression]]}</g>
      <g transform="translate(123 338)">${beard ? peepBeards[beard] : ''}</g>
      <g transform="translate(47 241)">${accessory ? peepAccessories[accessory] : ''}</g>
    </g>
  </svg>`;
}
