import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Check, ShoppingCart } from 'lucide-react-native';
import { storage } from '../../services/storage';
import { openDeliverySearch } from '../../services/delivery';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, GROCERY_ITEMS, CRAVING_VIBES } from '../../constants';
import type { Craving, CravingVibe } from '../../types';

type VibeFilter = CravingVibe | 'all';

interface GroceryEntry {
  id: string;
  name: string;
  emoji: string;
  vibes: readonly string[];
  tags: readonly string[];
}

export default function GroceryScreen() {
  const insets = useSafeAreaInsets();
  const [cravings, setCravings] = useState<Craving[]>([]);
  const [vibeFilter, setVibeFilter] = useState<VibeFilter>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [shoppedIds, setShoppedIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      storage.getProfile().then((profile) => {
        setCravings(profile?.cravings ?? []);
      });
    }, [])
  );

  // Items whose tags match a saved craving float to a dedicated section.
  const cravingMatches = useMemo(() => {
    if (cravings.length === 0) return [] as GroceryEntry[];
    const labels = cravings.map((c) => c.label.toLowerCase());
    return GROCERY_ITEMS.filter((item) =>
      item.tags.some((tag) => labels.some((label) => label.includes(tag) || tag.includes(label)))
    );
  }, [cravings]);

  const browseItems = useMemo(() => {
    const matchIds = new Set(cravingMatches.map((i) => i.id));
    return GROCERY_ITEMS.filter((item) => {
      if (matchIds.has(item.id)) return false;
      if (vibeFilter === 'all') return true;
      return (item.vibes as readonly string[]).includes(vibeFilter);
    });
  }, [vibeFilter, cravingMatches]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setShoppedIds((prev) => prev.filter((x) => x !== id));
  };

  const selectedItems = GROCERY_ITEMS.filter((i) => selectedIds.includes(i.id));
  const nextToShop = selectedItems.find((i) => !shoppedIds.includes(i.id));

  // Instacart search takes one query at a time, so the button walks
  // through the selected items one tap per item.
  const handleShopNext = async () => {
    if (!nextToShop) return;
    const ok = await openDeliverySearch('instacart', nextToShop.name);
    if (ok) {
      setShoppedIds((prev) => [...prev, nextToShop.id]);
    }
  };

  const renderItem = (item: GroceryEntry) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.itemCard, isSelected && styles.itemCardSelected]}
        onPress={() => toggleSelect(item.id)}
        activeOpacity={0.8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected }}
        accessibilityLabel={item.name}
      >
        <Text style={styles.itemEmoji}>{item.emoji}</Text>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={[styles.checkCircle, isSelected && styles.checkCircleSelected]}>
          {isSelected && <Check size={14} color={COLORS.white} strokeWidth={3} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          selectedIds.length > 0 && { paddingBottom: 120 },
        ]}
      >
        <Text style={styles.intro}>
          Snacks and staples that hit the spot - tap to build your list, then
          send it to Instacart.
        </Text>

        {cravingMatches.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>For your cravings</Text>
            <View style={styles.grid}>{cravingMatches.map(renderItem)}</View>
          </>
        )}

        <Text style={styles.sectionTitle}>
          {cravingMatches.length > 0 ? 'Browse more' : 'Browse'}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity
            style={[styles.filterChip, vibeFilter === 'all' && styles.filterChipActive]}
            onPress={() => setVibeFilter('all')}
          >
            <Text
              style={[styles.filterText, vibeFilter === 'all' && styles.filterTextActive]}
            >
              All
            </Text>
          </TouchableOpacity>
          {CRAVING_VIBES.map((vibe) => (
            <TouchableOpacity
              key={vibe.id}
              style={[styles.filterChip, vibeFilter === vibe.id && styles.filterChipActive]}
              onPress={() => setVibeFilter(vibe.id as CravingVibe)}
            >
              <Text
                style={[styles.filterText, vibeFilter === vibe.id && styles.filterTextActive]}
              >
                {vibe.emoji} {vibe.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.grid}>{browseItems.map(renderItem)}</View>
      </ScrollView>

      {selectedIds.length > 0 && (
        <View style={[styles.cartBar, { paddingBottom: Math.max(SPACING.md, insets.bottom) }]}>
          <View style={styles.cartInfo}>
            <Text style={styles.cartCount}>
              {selectedIds.length} {selectedIds.length === 1 ? 'item' : 'items'}
            </Text>
            <Text style={styles.cartHint}>
              {nextToShop
                ? `Next up: ${nextToShop.name}`
                : 'All sent to Instacart! 🎉'}
            </Text>
          </View>
          {nextToShop ? (
            <TouchableOpacity style={styles.cartButton} onPress={handleShopNext}>
              <ShoppingCart size={18} color={COLORS.white} />
              <Text style={styles.cartButtonText}>
                Shop{selectedIds.length > 1 ? ` (${shoppedIds.length + 1}/${selectedIds.length})` : ''}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.cartButton, styles.cartButtonDone]}
              onPress={() => {
                setSelectedIds([]);
                setShoppedIds([]);
              }}
            >
              <Text style={styles.cartButtonText}>Clear list</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  intro: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.md,
    letterSpacing: -0.3,
  },
  filterRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  filterChipActive: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
  filterText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
  },
  filterTextActive: {
    color: COLORS.white,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  itemCard: {
    width: '30%',
    minWidth: 100,
    flexGrow: 1,
    maxWidth: 160,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: COLORS.neutrals.gray[200],
    padding: SPACING.md,
    alignItems: 'center',
    position: 'relative',
  },
  itemCardSelected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.mutedTeal}15`,
  },
  itemEmoji: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  itemName: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.charcoal,
    textAlign: 'center',
  },
  checkCircle: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.neutrals.gray[300],
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircleSelected: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals.gray[200],
    padding: SPACING.md,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  cartInfo: {
    flex: 1,
  },
  cartCount: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
  },
  cartHint: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    marginTop: 2,
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  cartButtonDone: {
    backgroundColor: COLORS.neutrals.gray[500],
  },
  cartButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
  },
});
