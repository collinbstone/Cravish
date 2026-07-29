import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { DEFAULT_VIBE, COLORS, TYPOGRAPHY, SPACING, DISCLAIMER, CRAVING_VIBES, MEAL_OPTIONS } from '../../constants';
import { VibePicker } from '../../components/VibePicker';
import { SelectableList } from '../../components/SelectableList';
import { CategoryPicker } from '../../components/CategoryPicker';
import { PrimaryButton } from '../../components/PrimaryButton';
import { CravingInput } from '../../components/CravingInput';
import { storage } from '../../services/storage';
import { suggestionService } from '../../services/suggestions';
import type { CravingVibe } from '../../types';

export default function HomeScreen() {
  const [selectedVibes, setSelectedVibes] = useState<CravingVibe[]>([]);
  const [selectedMealOptions, setSelectedMealOptions] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cravingText, setCravingText] = useState('');
  const [isSurprising, setIsSurprising] = useState(false);
  // Aversion mode is the default, so photos start hidden.
  const [showFoodPhotos, setShowFoodPhotos] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  // Refresh on focus so a name/preference edited in Profile shows up here.
  useFocusEffect(
    React.useCallback(() => {
      storage.getProfile().then((profile) => {
        setShowFoodPhotos(profile?.showFoodPhotos ?? false);
        setUserName(profile?.name?.trim() || null);
      });
    }, [])
  );

  const toggleVibe = (vibe: CravingVibe) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const toggleMealOption = (id: string) => {
    setSelectedMealOptions((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleTogglePhotos = async (value: boolean) => {
    setShowFoodPhotos(value);
    await storage.updateProfile({ showFoodPhotos: value });
  };

  const handleShowIdeas = () => {
    const vibesToUse = selectedVibes.length > 0 ? selectedVibes : [DEFAULT_VIBE];

    const params: Record<string, string> = {
      vibes: vibesToUse.join(','),
    };

    if (selectedMealOptions.length > 0) {
      params.mealOptions = selectedMealOptions.join(',');
    }

    if (cravingText) {
      params.freeText = cravingText;
    }

    if (selectedCategory) {
      params.category = selectedCategory;
    }

    router.push({
      pathname: '/suggestions',
      params,
    });
  };

  // Zero-decision mode: random vibe + saved cravings -> one random dish,
  // straight to the make-it/order-it screen.
  const handleSurpriseMe = async () => {
    setIsSurprising(true);
    try {
      const profile = await storage.getProfile();
      const randomVibe =
        CRAVING_VIBES[Math.floor(Math.random() * CRAVING_VIBES.length)].id as CravingVibe;

      const response = await suggestionService.generateSuggestions({
        vibes: [randomVibe],
        aversions: profile?.aversions ?? [],
        cravings: profile?.cravings ?? [],
        timeOfDay: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locale: 'en-US',
      });

      const dish =
        response.dishes[Math.floor(Math.random() * response.dishes.length)];
      if (dish) {
        router.push({
          pathname: '/meal-action',
          params: { dish: JSON.stringify(dish) },
        });
      }
    } catch (error) {
      console.error('Error picking a surprise dish:', error);
    } finally {
      setIsSurprising(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {userName ? `Hi, ${userName}!` : 'Hi there!'}
        </Text>
        <Text style={styles.subtitle}>What are you craving today?</Text>
      </View>

      <View style={styles.photoToggleCard}>
        <View style={styles.photoToggleText}>
          <Text style={styles.photoToggleLabel}>
            {showFoodPhotos ? 'Food photos on' : 'Aversion mode on'}
          </Text>
          <Text style={styles.photoToggleHint}>
            {showFoodPhotos
              ? 'Feeling queasy? Turn photos off any time'
              : 'Aversion mode is selected by default. Photos stay hidden.'}
          </Text>
        </View>
        <Switch
          value={showFoodPhotos}
          onValueChange={handleTogglePhotos}
          trackColor={{
            false: COLORS.neutrals.gray[300],
            true: COLORS.primary.mutedTeal,
          }}
          thumbColor={COLORS.white}
          accessibilityLabel="Show food photos"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pick your vibe</Text>
        <VibePicker
          selectedVibes={selectedVibes}
          onToggleVibe={toggleVibe}
        />
      </View>

      {selectedVibes.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meal options</Text>
          <Text style={styles.sectionHint}>Optional - skip if nothing fits</Text>
          <SelectableList
            options={MEAL_OPTIONS}
            selectedIds={selectedMealOptions}
            onToggle={toggleMealOption}
          />
        </View>
      )}

      <View style={styles.categorySection}>
        <CategoryPicker
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </View>

      <View style={styles.section}>
        <CravingInput
          value={cravingText}
          onChangeText={setCravingText}
          placeholder="What are you craving? (optional)"
          label="Anything specific in mind?"
        />
      </View>

      <PrimaryButton
        title="Show me ideas"
        onPress={handleShowIdeas}
        disabled={false}
        testID="show-ideas-button"
      />

      <TouchableOpacity
        style={styles.surpriseButton}
        onPress={handleSurpriseMe}
        disabled={isSurprising}
        accessibilityRole="button"
        accessibilityLabel="Surprise me with a random dish"
      >
        {isSurprising ? (
          <ActivityIndicator size="small" color={COLORS.primary.darkSlate} />
        ) : (
          <Text style={styles.surpriseButtonText}>🎲 Surprise me</Text>
        )}
      </TouchableOpacity>

      <View style={styles.disclaimerContainer}>
        <Text style={styles.disclaimer}>{DISCLAIMER.short}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING['3xl'],
  },
  header: {
    marginBottom: SPACING['2xl'],
    marginTop: SPACING.sm,
  },
  greeting: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.primary,
    marginBottom: SPACING.xs,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  section: {
    marginBottom: SPACING['2xl'],
  },
  categorySection: {
    marginBottom: SPACING.xl,
    marginHorizontal: -SPACING.lg,
  },
  sectionHint: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    marginTop: -SPACING.sm,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.primary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  photoToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  photoToggleText: {
    flex: 1,
  },
  photoToggleLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: 2,
  },
  photoToggleHint: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  surpriseButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  surpriseButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  disclaimerContainer: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  disclaimer: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[400],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
});
