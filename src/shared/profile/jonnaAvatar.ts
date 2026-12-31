import { i18n } from '@/shared/i18n';
import { Avatar, Style } from '@dicebear/core/lite';
import definition from '@dicebear/styles/jonna.json';

import { isJsonObject, type JsonValue } from '@/shared/utils/json';

type JonnaChoice = { value: string; label: string; color?: string };
type JonnaCategory = { key: string; label: string; options: readonly JonnaChoice[] };

export type JonnaAvatarParts = {
  style: 'jonna';
  seed: string;
  choices: Record<string, string>;
};

const style = new Style(definition);
const labels: Readonly<Record<string, string>> = {
  bust: 'Build',
  clothes: 'Outfit',
  facialHair: 'Facial hair',
  hair: 'Hair & headwear',
  head: 'Face shape',
  hearingAid: 'Hearing aids',
  mouth: 'Mouth & expression',
};
const auto = {
  value: '',
  get label() {
    return i18n.t('ui.jonna.avatar.auto');
  },
};
const none = {
  value: 'none',
  get label() {
    return i18n.t('ui.jonna.avatar.none');
  },
};

function labelFor(name: string) {
  return name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

const componentOrder = [
  'hair',
  'clothes',
  'earrings',
  'glasses',
  'facialHair',
  'eyes',
  'eyebrows',
  'mouth',
  'head',
  'nose',
  'details',
  'hearingAid',
  'bust',
] as const satisfies readonly (keyof typeof definition.components)[];

function colorCategory(key: string, values: readonly string[]): JonnaCategory {
  return {
    key: `${key}Color`,
    label:
      key === 'skin'
        ? i18n.t('ui.avatar.option.grid.skin.tone')
        : i18n.t('ui.jonna.avatar.value1.color', { value1: String(labelFor(key)) }),
    options: [
      auto,
      ...values.map((color) => ({ value: color, label: color.toUpperCase(), color })),
    ],
  };
}

export const jonnaCategories: readonly JonnaCategory[] = [
  colorCategory('skin', definition.colors.skin.values),
  ...componentOrder.map((key) => {
    const component = definition.components[key];
    return {
      key,
      label: labels[key] ?? labelFor(key),
      options: [
        auto,
        ...('probability' in component ? [none] : []),
        ...Object.keys(component.variants).map((value) => ({ value, label: labelFor(value) })),
      ],
    };
  }),
  ...Object.entries(definition.colors)
    .filter(([key]) => key !== 'skin')
    .map(([key, { values }]) => colorCategory(key, values)),
];

const allowedChoices = new Map(
  jonnaCategories.map(({ key, options }) => [
    key,
    new Set(options.map(({ value }) => value).filter(Boolean)),
  ]),
);

export const defaultJonnaAvatar: JonnaAvatarParts = { style: 'jonna', seed: 'KANYA', choices: {} };

export function readJonnaAvatar(value: JsonValue): JonnaAvatarParts | null {
  if (
    !isJsonObject(value) ||
    value.style !== 'jonna' ||
    typeof value.seed !== 'string' ||
    value.seed.length > 64 ||
    !isJsonObject(value.choices)
  ) {
    return null;
  }
  const choices: Record<string, string> = {};
  for (const [key, option] of Object.entries(value.choices)) {
    if (typeof option !== 'string' || !allowedChoices.get(key)?.has(option)) return null;
    choices[key] = option;
  }
  return { style: 'jonna', seed: value.seed, choices };
}

export function renderJonnaAvatar(avatar: JonnaAvatarParts): string {
  const options: Record<string, string | number> = { seed: avatar.seed };
  for (const [key, value] of Object.entries(avatar.choices)) {
    if (key.endsWith('Color')) {
      options[key] = value;
    } else {
      options[`${key}Probability`] = value === 'none' ? 0 : 100;
      if (value !== 'none') options[`${key}Variant`] = value;
    }
  }
  // React Native SVG only needs the rendered artwork.
  return new Avatar(style, options).toString().replace(/<metadata[\s\S]*?<\/metadata>/, '');
}
