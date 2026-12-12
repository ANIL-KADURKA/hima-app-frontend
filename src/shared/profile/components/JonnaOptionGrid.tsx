import { useCallback, useState } from 'react';

import {
  jonnaCategories,
  renderJonnaAvatar,
  type JonnaAvatarParts,
} from '@/shared/profile/jonnaAvatar';
import { AvatarPicker } from './AvatarPicker';

function selectChoice(avatar: JonnaAvatarParts, key: string, value: string): JonnaAvatarParts {
  const choices = { ...avatar.choices };
  if (value) choices[key] = value;
  else delete choices[key];
  return { ...avatar, choices };
}

export function JonnaOptionGrid({
  parts,
  onChange,
  disabled,
}: {
  parts: JonnaAvatarParts;
  onChange: (parts: JonnaAvatarParts) => void;
  disabled: boolean;
}) {
  const [index, setIndex] = useState(0);
  const category = jonnaCategories[index];
  const { seed } = parts;
  // Every thumbnail supplies its own value for this category.
  const otherChoices = JSON.stringify(
    Object.entries(parts.choices).filter(([key]) => key !== category.key),
  );
  const renderPreview = useCallback(
    (value: string) => {
      if (!value || value === 'none') return null;
      const choices = Object.fromEntries(JSON.parse(otherChoices) as [string, string][]);
      choices[category.key] = value;
      return renderJonnaAvatar({ style: 'jonna', seed, choices });
    },
    [category.key, otherChoices, seed],
  );
  return (
    <AvatarPicker
      categories={jonnaCategories}
      category={category.key}
      tiles={category.options}
      renderPreview={renderPreview}
      activeValue={parts.choices[category.key] ?? ''}
      onCategoryChange={(key) =>
        setIndex(jonnaCategories.findIndex((option) => option.key === key))
      }
      onSelect={(value) => onChange(selectChoice(parts, category.key, value))}
      disabled={disabled}
    />
  );
}
