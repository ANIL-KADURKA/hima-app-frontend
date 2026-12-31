import { i18n, useAppLocale } from '@/shared/i18n';
import { useCallback, useState } from 'react';

import {
  avatarSkinTones,
  getAvatarOptions,
  renderAvatar,
  type AvatarCatalog,
  type AvatarParts,
} from '@/shared/profile/avatar';
import { AvatarPicker } from './AvatarPicker';

const categories: readonly { key: keyof AvatarParts; label: string }[] = [
  {
    key: 'skin',
    get label() {
      return i18n.t('ui.avatar.option.grid.skin.tone');
    },
  },
  {
    key: 'hair',
    get label() {
      return i18n.t('ui.avatar.option.grid.hair');
    },
  },
  {
    key: 'outfit',
    get label() {
      return i18n.t('ui.avatar.option.grid.outfits.poses');
    },
  },
  {
    key: 'accessory',
    get label() {
      return i18n.t('ui.avatar.option.grid.accessories');
    },
  },
  {
    key: 'beard',
    get label() {
      return i18n.t('ui.avatar.option.grid.facial.hair');
    },
  },
  {
    key: 'expression',
    get label() {
      return i18n.t('ui.avatar.option.grid.expression');
    },
  },
];

export function AvatarOptionGrid({
  catalog,
  parts,
  onChange,
  disabled,
}: {
  catalog: AvatarCatalog;
  parts: AvatarParts;
  onChange: (next: AvatarParts) => void;
  disabled: boolean;
}) {
  useAppLocale();
  const [part, setPart] = useState<keyof AvatarParts>('skin');
  const options = getAvatarOptions(catalog, part);
  const tiles = options.map((label, index) => ({
    label,
    value: index,
    color: part === 'skin' ? `#${avatarSkinTones[index]}` : undefined,
  }));
  const previewParts: AvatarParts = { ...parts, [part]: 0 };
  const { hair, skin, outfit, accessory, beard, expression } = previewParts;
  const renderPreview = useCallback(
    (value: number) => {
      const preview = { catalog, hair, skin, outfit, accessory, beard, expression };
      preview[part] = value;
      return renderAvatar(preview, part === 'outfit' ? 'full' : 'head');
    },
    [catalog, hair, skin, outfit, accessory, beard, expression, part],
  );

  return (
    <AvatarPicker
      categories={categories}
      category={part}
      tiles={tiles}
      renderPreview={renderPreview}
      activeValue={parts[part]}
      onCategoryChange={setPart}
      onSelect={(index) => onChange({ ...parts, [part]: index })}
      disabled={disabled}
    />
  );
}
