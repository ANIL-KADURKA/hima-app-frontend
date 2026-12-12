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
  { key: 'skin', label: 'Skin tone' },
  { key: 'hair', label: 'Hair' },
  { key: 'outfit', label: 'Outfits & poses' },
  { key: 'accessory', label: 'Accessories' },
  { key: 'beard', label: 'Facial hair' },
  { key: 'expression', label: 'Expression' },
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
