import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import {
  SegmentedControl,
  ShoppingRow,
  StatusView,
  type SegmentOption,
} from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { AppTabsParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { showDialog } from '@/store/useDialogStore';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import { useTheme } from '@/theme';
import {
  groupByRecipe,
  mergeShoppingItems,
  type MergedShoppingItem,
} from '@/utils/groupByRecipe';
import { formatQuantity } from '@/utils/scaleQuantity';

type ViewMode = 'byRecipe' | 'merged';

export function ShoppingScreen(
  _: BottomTabScreenProps<AppTabsParamList, 'Shopping'>,
) {
  const rootNavigation = useNavigation();
  const { t } = useTranslation();
  const { colors, radius, spacing } = useTheme();
  const userId = useAuthStore(s => s.sessionUserId);
  const [viewMode, setViewMode] = useState<ViewMode>('byRecipe');

  const items = useShoppingStore(selectShoppingItems(userId));
  const { checked, total } = useShoppingStore(
    useShallow(selectShoppingProgress(userId)),
  );
  const {
    toggleItem,
    toggleItems,
    removeItem,
    removeItems,
    removeChecked,
    clear,
  } = useShoppingStore(
    useShallow(s => ({
      toggleItem: s.toggleItem,
      toggleItems: s.toggleItems,
      removeItem: s.removeItem,
      removeItems: s.removeItems,
      removeChecked: s.removeChecked,
      clear: s.clear,
    })),
  );

  const sections = useMemo(() => groupByRecipe(items), [items]);
  const mergedItems = useMemo(() => mergeShoppingItems(items), [items]);
  const viewOptions = useMemo<readonly SegmentOption<ViewMode>[]>(
    () => [
      { value: 'byRecipe', label: `${t.byRecipe} (${total})` },
      { value: 'merged', label: `${t.merged} (${mergedItems.length})` },
    ],
    [mergedItems.length, t.byRecipe, t.merged, total],
  );
  const mergedChecked = useMemo(
    () => mergedItems.reduce((sum, item) => sum + (item.checked ? 1 : 0), 0),
    [mergedItems],
  );

  const toggle = useCallback(
    (itemId: string) => userId && toggleItem(userId, itemId),
    [userId, toggleItem],
  );
  const remove = useCallback(
    (itemId: string) => userId && removeItem(userId, itemId),
    [userId, removeItem],
  );

  const confirmClear = () =>
    showDialog(t.clearTitle, t.clearMsg, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.clearAllItems,
        style: 'destructive',
        onPress: () => userId && clear(userId),
      },
    ]);

  const confirmRemoveMerged = (item: MergedShoppingItem) => {
    if (!userId) {
      return;
    }
    if (item.recipeTitles.length <= 1) {
      removeItems(userId, item.itemIds);
      return;
    }
    showDialog(
      t.removeItemTitle(item.name),
      t.removeItemMsg(
        item.name,
        item.recipeTitles.length,
        item.recipeTitles.join(', '),
      ),
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: () => removeItems(userId, item.itemIds),
        },
      ],
    );
  };

  const progressRatio = total > 0 ? Math.min(1, checked / total) : 0;
  const allBought = total > 0 && checked === total;

  const renderMergedRow = ({ item }: { item: MergedShoppingItem }) => {
    const quantity = `${formatQuantity(item.quantity)} ${item.unit}`.trim();
    const sources = item.recipeTitles.join(' · ');
    const isMerged = item.quantities.length > 1;
    const breakdown = item.quantities.map(formatQuantity).join(' + ');

    return (
      <View
        style={[
          styles.mergedRow,
          {
            backgroundColor: colors.surface,
            borderColor: isMerged && !item.checked ? colors.primary : colors.border,
            borderRadius: radius.md,
            marginBottom: spacing.sm,
          },
        ]}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.checked }}
          accessibilityLabel={`${item.name}, ${quantity}`}
          onPress={() => userId && toggleItems(userId, item.itemIds)}
          style={[styles.mergedMain, { padding: spacing.md, gap: spacing.sm }]}
        >
          <Text style={[styles.box, { color: colors.primary }]}>
            {item.checked ? '☑' : '☐'}
          </Text>
          <View style={styles.mergedInfo}>
            <Text muted={item.checked} style={item.checked && styles.done}>
              {item.name}
            </Text>
            <Text variant="caption" muted numberOfLines={1}>
              {isMerged
                ? `${t.recipesCount(item.recipeTitles.length)} (${breakdown}) · ${sources}`
                : sources}
            </Text>
          </View>
          <View
            style={[
              styles.qtyPill,
              {
                backgroundColor: item.checked ? colors.background : colors.surfaceAlt,
                borderRadius: radius.sm,
              },
            ]}
          >
            <Text
              variant="caption"
              style={{
                color: item.checked ? colors.textMuted : colors.primary,
                fontWeight: '700',
              }}
            >
              {quantity}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t.delete} ${item.name}`}
          hitSlop={8}
          onPress={() => confirmRemoveMerged(item)}
          style={{ padding: spacing.md }}
        >
          <Text style={{ color: colors.danger }}>✕</Text>
        </Pressable>
      </View>
    );
  };

  const footer =
    total > 0 ? (
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            padding: spacing.md,
            gap: spacing.sm,
          },
        ]}
      >
        <Button
          variant="secondary"
          title={t.removeChecked}
          onPress={() => userId && removeChecked(userId)}
          disabled={checked === 0}
          style={styles.button}
        />
        <Button
          variant="danger"
          title={t.clearAllItems}
          onPress={confirmClear}
          style={styles.button}
        />
      </View>
    ) : null;

  return (
    <AppLayout header={<Header title={t.shopping} />} footer={footer}>
      {total === 0 ? (
        <View style={[styles.emptyWrap, { gap: spacing.md }]}>
          <StatusView kind="empty" message={t.shoppingEmpty} />
          <Button
            variant="secondary"
            title={t.exploreRecipes}
            onPress={() =>
              rootNavigation.navigate('Tabs', {
                screen: 'Discover',
                params: { screen: 'DiscoverList' },
              })
            }
          />
        </View>
      ) : (
        <>
          <View style={{ gap: spacing.xs + 2 }}>
            <View style={styles.progressHeader}>
              <Text variant="subtitle">
                {viewMode === 'byRecipe'
                  ? t.itemsBought(checked, total)
                  : t.itemsMerged(mergedChecked, mergedItems.length, total)}
              </Text>
              <Text
                variant="caption"
                style={{
                  color: allBought ? colors.success : colors.primary,
                  fontWeight: '700',
                }}
              >
                {allBought ? t.done : `${Math.round(progressRatio * 100)} %`}
              </Text>
            </View>
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: allBought ? colors.success : colors.primary,
                    width: `${Math.round(progressRatio * 100)}%`,
                  },
                ]}
              />
            </View>
          </View>
          <SegmentedControl
            options={viewOptions}
            value={viewMode}
            onChange={setViewMode}
          />
          {viewMode === 'byRecipe' ? (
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
          ) : (
            <FlatList
              data={mergedItems}
              keyExtractor={item => item.key}
              showsVerticalScrollIndicator={false}
              renderItem={renderMergedRow}
            />
          )}
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  button: {
    flex: 1,
  },
  mergedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  mergedMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    fontSize: 22,
  },
  mergedInfo: {
    flex: 1,
  },
  qtyPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  done: {
    textDecorationLine: 'line-through',
  },
});
