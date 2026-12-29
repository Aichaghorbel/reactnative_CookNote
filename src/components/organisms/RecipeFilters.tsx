import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip } from '@/components/atoms';
import { SearchBar } from '@/components/molecules';
import { useTheme } from '@/theme';
import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from '@/types';

const DURATION_OPTIONS = [15, 30, 60] as const;

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  difficulty: Difficulty | null;
  onDifficultyChange: (difficulty: Difficulty | null) => void;
  maxDuration: number | null;
  onMaxDurationChange: (minutes: number | null) => void;
};

export function RecipeFilters({
  query,
  onQueryChange,
  difficulty,
  onDifficultyChange,
  maxDuration,
  onMaxDurationChange,
}: Props) {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <SearchBar value={query} onChangeText={onQueryChange} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.row, { gap: spacing.sm }]}>
          {DIFFICULTIES.map(level => (
            <Chip
              key={level}
              label={DIFFICULTY_LABELS[level]}
              selected={difficulty === level}
              // Un second appui sur le filtre actif le désactive.
              onPress={() => onDifficultyChange(difficulty === level ? null : level)}
            />
          ))}
          {DURATION_OPTIONS.map(minutes => (
            <Chip
              key={minutes}
              label={`≤ ${minutes} min`}
              selected={maxDuration === minutes}
              onPress={() => onMaxDurationChange(maxDuration === minutes ? null : minutes)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});