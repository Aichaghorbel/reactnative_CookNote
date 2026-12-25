import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip } from '@/components/atoms';
import { SearchBar } from '@/components/molecules';
import { useTheme } from '@/theme';
import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from '@/types';

export type DurationRange = 'quick' | 'medium' | 'long' | 'extra';

type DurationRangeDef = {
  key: DurationRange;
  label: string;
  matches: (durationMin: number) => boolean;
};

/** Tranches strictement séparées : 15 min tombe dans « ≤ 15 min », 16 min dans « 16–30 min ». */
export const DURATION_RANGES: readonly DurationRangeDef[] = [
  { key: 'quick', label: '≤ 15 min', matches: minutes => minutes <= 15 },
  { key: 'medium', label: '16–30 min', matches: minutes => minutes > 15 && minutes <= 30 },
  { key: 'long', label: '31–60 min', matches: minutes => minutes > 30 && minutes <= 60 },
  { key: 'extra', label: '> 60 min', matches: minutes => minutes > 60 },
];

export const matchesDurationRange = (
  durationMin: number,
  range: DurationRange | null,
): boolean => {
  if (range === null) {
    return true;
  }
  const found = DURATION_RANGES.find(item => item.key === range);
  return found ? found.matches(durationMin) : true;
};

export const getDurationRangeLabel = (range: DurationRange): string =>
  DURATION_RANGES.find(item => item.key === range)?.label ?? '';

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  difficulty: Difficulty | null;
  onDifficultyChange: (difficulty: Difficulty | null) => void;
  durationRange: DurationRange | null;
  onDurationRangeChange: (range: DurationRange | null) => void;
};

export function RecipeFilters({
  query,
  onQueryChange,
  difficulty,
  onDifficultyChange,
  durationRange,
  onDurationRangeChange,
}: Props) {
  const { colors, spacing } = useTheme();
  const hasFilters = difficulty !== null || durationRange !== null;

  const resetFilters = () => {
    onDifficultyChange(null);
    onDurationRangeChange(null);
  };

  return (
    <View style={{ gap: spacing.sm + 2 }}>
      <SearchBar value={query} onChangeText={onQueryChange} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.strip,
          { gap: spacing.xs + 3, paddingRight: spacing.md },
        ]}
      >
        <Chip
          compact
          label="Tout"
          selected={!hasFilters}
          onPress={resetFilters}
        />

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {DIFFICULTIES.map(level => (
          <Chip
            key={level}
            compact
            label={DIFFICULTY_LABELS[level]}
            selected={difficulty === level}
            onPress={() =>
              onDifficultyChange(difficulty === level ? null : level)
            }
          />
        ))}

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {DURATION_RANGES.map(range => (
          <Chip
            key={range.key}
            compact
            label={range.label}
            selected={durationRange === range.key}
            onPress={() =>
              onDurationRangeChange(
                durationRange === range.key ? null : range.key,
              )
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  divider: {
    width: 1,
    height: 22,
    marginHorizontal: 3,
  },
});
