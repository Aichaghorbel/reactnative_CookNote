import React, { useCallback, useMemo } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { ShoppingRow } from '@/components/molecules/ShoppingRow';
import { StatusView } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AppTabsParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import { showDialog } from '@/store/useDialogStore';
import { useTheme } from '@/theme';
import { groupByRecipe } from '@/utils/groupByRecipe';

export function ShoppingScreen({
  navigation,
}: BottomTabScreenProps<AppTabsParamList, 'Shopping'>) {
  const { colors, spacing } = useTheme();
  const userId = useAuthStore(s => s.sessionUserId);
  const items = useShoppingStore(selectShoppingItems(userId));
  const { checked, total } = useShoppingStore(
    useShallow(selectShoppingProgress(userId)),
  );
  const { toggleItem, removeItem, removeChecked, clear } = useShoppingStore(
    useShallow(s => ({
      toggleItem: s.toggleItem,
      removeItem: s.removeItem,
      removeChecked: s.removeChecked,
      clear: s.clear,
    })),
  );

  const sections = useMemo(() => groupByRecipe(items), [items]);

  const toggle = useCallback(
    (itemId: string) => userId && toggleItem(userId, itemId),
    [userId, toggleItem],
  );
  const remove = useCallback(
    (itemId: string) => userId && removeItem(userId, itemId),
    [userId, removeItem],
  );

  const confirmClear = () =>
    showDialog('Tout vider ?', 'Tous les articles seront supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Vider',
        style: 'destructive',
        onPress: () => userId && clear(userId),
      },
    ]);

  const footer =
    total > 0 ? (
      <View style={[styles.footer, { padding: spacing.md, gap: spacing.sm }]}>
        <Button
          variant="secondary"
          title="Supprimer les cochés"
          onPress={() => userId && removeChecked(userId)}
          disabled={checked === 0}
          style={styles.button}
        />
        <Button
          variant="danger"
          title="Tout vider"
          onPress={confirmClear}
          style={styles.button}
        />
      </View>
    ) : null;

  return (
    <AppLayout
      header={<Header title="Courses" onBack={() => navigation.goBack()} />}
      footer={footer}
    >
      {total === 0 ? (
        <StatusView
          kind="empty"
          message="Votre liste est vide. Ajoutez des ingrédients depuis une recette."
        />
      ) : (
        <>
          <Text variant="subtitle">
            {`${checked} / ${total} articles achetés`}
          </Text>
          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            renderSectionHeader={({ section }) => (
              <Text
                variant="subtitle"
                style={{
                  backgroundColor: colors.background,
                  paddingVertical: spacing.sm,
                }}
              >
                {section.title}
              </Text>
            )}
            renderItem={({ item }) => (
              <ShoppingRow item={item} onToggle={toggle} onRemove={remove} />
            )}
          />
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row' },
  button: { flex: 1 },
});
