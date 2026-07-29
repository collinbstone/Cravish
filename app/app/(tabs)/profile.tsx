import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { RefreshCw, MapPin, UserCircle } from 'lucide-react-native';
import { storage } from '../../services/storage';
import { locationService } from '../../services/location';
import { useAuth } from '../../contexts/AuthContext';
import { AversionList } from '../../components/AversionList';
import { AddAversionSheet } from '../../components/AddAversionSheet';
import { CravingList } from '../../components/CravingList';
import { AddCravingSheet } from '../../components/AddCravingSheet';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { Disclaimer } from '../../components/Disclaimer';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, DIETARY_PREFERENCES, NUTRITION_GOALS } from '../../constants';
import { gestationalWeeks, formatDueDate } from '../../utils/pregnancy';
import type { Aversion, Craving, UserLocation, LocationMode } from '../../types';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isGuest, isCloudEnabled, signOut, deleteAccount } = useAuth();
  const [isSignOutModalVisible, setIsSignOutModalVisible] = useState(false);
  const [isDeleteAccountModalVisible, setIsDeleteAccountModalVisible] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [aversions, setAversions] = useState<Aversion[]>([]);
  const [cravings, setCravings] = useState<Craving[]>([]);
  const [isAddAversionSheetVisible, setIsAddAversionSheetVisible] = useState(false);
  const [isAddCravingSheetVisible, setIsAddCravingSheetVisible] = useState(false);
  const [editingAversion, setEditingAversion] = useState<Aversion | null>(null);
  const [editingCraving, setEditingCraving] = useState<Craving | null>(null);
  const [deleteAversionId, setDeleteAversionId] = useState<string | null>(null);
  const [deleteCravingId, setDeleteCravingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [locationMode, setLocationMode] = useState<LocationMode | null>(null);
  const [manualLocationInput, setManualLocationInput] = useState('');
  const [isResetModalVisible, setIsResetModalVisible] = useState(false);
  const [aboutYou, setAboutYou] = useState<{
    name?: string;
    isPregnant?: boolean;
    dueDate?: string;
    dietaryPreferences: string[];
    nutritionGoals: string[];
  }>({ dietaryPreferences: [], nutritionGoals: [] });

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const profile = await storage.getProfile();
      setAversions(profile?.aversions || []);
      setCravings(profile?.cravings || []);
      setLocation(profile?.location || null);
      setAboutYou({
        name: profile?.name,
        isPregnant: profile?.isPregnant,
        dueDate: profile?.dueDate,
        dietaryPreferences: profile?.dietaryPreferences ?? [],
        nutritionGoals: profile?.nutritionGoals ?? [],
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Could not load your profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAddAversion = () => {
    setEditingAversion(null);
    setIsAddAversionSheetVisible(true);
  };

  const handleEditAversion = (aversion: Aversion) => {
    setEditingAversion(aversion);
    setIsAddAversionSheetVisible(true);
  };

  const handleSaveAversion = async (label: string, intensity: 1 | 2 | 3) => {
    try {
      if (editingAversion) {
        const updatedAversions = aversions.map((a) =>
          a.id === editingAversion.id
            ? { ...a, label, intensity }
            : a
        );
        setAversions(updatedAversions);
        await storage.updateProfile({ aversions: updatedAversions });
      } else {
        const newAversion: Aversion = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          label,
          intensity,
        };
        const updatedAversions = [...aversions, newAversion];
        setAversions(updatedAversions);
        await storage.updateProfile({ aversions: updatedAversions });
      }
      setIsAddAversionSheetVisible(false);
      setEditingAversion(null);
    } catch (error) {
      console.error('Error saving aversion:', error);
      Alert.alert('Error', 'Could not save your aversion');
    }
  };

  const handleDeleteAversion = (id: string) => {
    setDeleteAversionId(id);
  };

  const confirmDelete = async () => {
    if (!deleteAversionId) return;

    try {
      const updatedAversions = aversions.filter((a) => a.id !== deleteAversionId);
      setAversions(updatedAversions);
      await storage.updateProfile({ aversions: updatedAversions });
      setDeleteAversionId(null);
    } catch (error) {
      console.error('Error deleting aversion:', error);
      Alert.alert('Error', 'Could not delete your aversion');
    }
  };

  const handleAddCraving = () => {
    setEditingCraving(null);
    setIsAddCravingSheetVisible(true);
  };

  const handleEditCraving = (craving: Craving) => {
    setEditingCraving(craving);
    setIsAddCravingSheetVisible(true);
  };

  const handleSaveCraving = async (label: string) => {
    try {
      if (editingCraving) {
        const updatedCravings = cravings.map((c) =>
          c.id === editingCraving.id
            ? { ...c, label }
            : c
        );
        setCravings(updatedCravings);
        await storage.updateProfile({ cravings: updatedCravings });
      } else {
        const newCraving: Craving = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          label,
        };
        const updatedCravings = [...cravings, newCraving];
        setCravings(updatedCravings);
        await storage.updateProfile({ cravings: updatedCravings });
      }
      setIsAddCravingSheetVisible(false);
      setEditingCraving(null);
    } catch (error) {
      console.error('Error saving craving:', error);
      Alert.alert('Error', 'Could not save your craving');
    }
  };

  const handleDeleteCraving = (id: string) => {
    setDeleteCravingId(id);
  };

  const confirmDeleteCraving = async () => {
    if (!deleteCravingId) return;

    try {
      const updatedCravings = cravings.filter((c) => c.id !== deleteCravingId);
      setCravings(updatedCravings);
      await storage.updateProfile({ cravings: updatedCravings });
      setDeleteCravingId(null);
    } catch (error) {
      console.error('Error deleting craving:', error);
      Alert.alert('Error', 'Could not delete your craving');
    }
  };

  const handleUseGps = async () => {
    setIsSavingLocation(true);
    try {
      const newLocation = await locationService.getUserLocation('gps');
      if (newLocation.mode !== 'gps') {
        Alert.alert(
          'Location unavailable',
          'We couldn\'t get your GPS location. Try entering a city or ZIP instead.'
        );
        return;
      }
      setLocation(newLocation);
      await storage.updateProfile({ location: newLocation });
      setIsEditingLocation(false);
    } catch (error) {
      console.error('Error getting GPS location:', error);
      Alert.alert('Error', 'Could not get your location');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleSaveManualLocation = async () => {
    const input = manualLocationInput.trim();
    if (!locationService.isValidZipOrCity(input)) {
      Alert.alert('Hmm', 'Please enter a valid city name or ZIP code.');
      return;
    }
    setIsSavingLocation(true);
    try {
      const newLocation = { mode: 'manual' as LocationMode, manualLocation: input };
      setLocation(newLocation);
      await storage.updateProfile({ location: newLocation });
      setIsEditingLocation(false);
      setManualLocationInput('');
    } catch (error) {
      console.error('Error saving location:', error);
      Alert.alert('Error', 'Could not save your location');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleSignOut = async () => {
    setIsSignOutModalVisible(false);
    await signOut();
    router.replace('/auth/sign-in');
  };

  const handleDeleteAccount = async () => {
    setIsDeleteAccountModalVisible(false);
    setIsDeletingAccount(true);
    try {
      const result = await deleteAccount();
      if (result.error) {
        Alert.alert('Could not delete account', result.error);
        return;
      }
      router.replace('/auth/sign-in');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const locationLabel = location
    ? location.mode === 'gps'
      ? 'Using your GPS location'
      : location.manualLocation || 'Not set'
    : 'Not set';

  const handleResetOnboarding = () => {
    setIsResetModalVisible(true);
  };

  const confirmResetOnboarding = async () => {
    try {
      await storage.updateProfile({
        hasCompletedOnboarding: false,
        currentOnboardingStep: 0,
      });
      setIsResetModalVisible(false);
      router.replace('/onboarding');
    } catch (error) {
      console.error('Error resetting onboarding:', error);
      Alert.alert('Error', 'Could not reset onboarding');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.accountCard}>
          <View style={styles.accountRow}>
            <UserCircle size={40} color={COLORS.primary.darkSlate} strokeWidth={1.5} />
            <View style={styles.accountInfo}>
              {user ? (
                <>
                  <Text style={styles.accountName}>{user.email}</Text>
                  <Text style={styles.accountSubtext}>
                    Your cravings, likes, and history sync to your account
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.accountName}>Guest</Text>
                  <Text style={styles.accountSubtext}>
                    {isCloudEnabled
                      ? 'Sign in to keep your data if you switch phones'
                      : 'Everything is saved on this device'}
                  </Text>
                </>
              )}
            </View>
          </View>
          {user ? (
            <>
              <TouchableOpacity
                style={styles.accountButton}
                onPress={() => setIsSignOutModalVisible(true)}
              >
                <Text style={styles.accountButtonText}>Sign out</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteAccountButton}
                onPress={() => setIsDeleteAccountModalVisible(true)}
                disabled={isDeletingAccount}
              >
                {isDeletingAccount ? (
                  <ActivityIndicator size="small" color={COLORS.error} />
                ) : (
                  <Text style={styles.deleteAccountText}>Delete account</Text>
                )}
              </TouchableOpacity>
            </>
          ) : isCloudEnabled ? (
            <TouchableOpacity
              style={[styles.accountButton, styles.accountButtonPrimary]}
              onPress={() => router.push('/auth/sign-in')}
            >
              <Text style={[styles.accountButtonText, styles.accountButtonTextPrimary]}>
                Sign in or create account
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About You</Text>
        <View style={styles.aboutCardPlain}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Name</Text>
            <Text style={styles.aboutValue}>{aboutYou.name || 'Not set'}</Text>
          </View>

          {aboutYou.isPregnant ? (
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Due date</Text>
              <Text style={styles.aboutValue}>
                {formatDueDate(aboutYou.dueDate) ?? 'Not set'}
                {gestationalWeeks(aboutYou.dueDate) !== null
                  ? ` · ${gestationalWeeks(aboutYou.dueDate)} weeks`
                  : ''}
              </Text>
            </View>
          ) : null}

          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Dietary</Text>
            <Text style={styles.aboutValue}>
              {aboutYou.dietaryPreferences.length
                ? aboutYou.dietaryPreferences
                    .map((id) => DIETARY_PREFERENCES.find((d) => d.id === id)?.label ?? id)
                    .join(', ')
                : 'None'}
            </Text>
          </View>

          <View style={[styles.aboutRow, styles.aboutRowLast]}>
            <Text style={styles.aboutLabel}>Goals</Text>
            <Text style={styles.aboutValue}>
              {aboutYou.nutritionGoals.length
                ? aboutYou.nutritionGoals
                    .map((id) => NUTRITION_GOALS.find((g) => g.id === id)?.label ?? id)
                    .join(', ')
                : 'None'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Aversions</Text>
          <Text style={styles.sectionCount}>
            {aversions.length} {aversions.length === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButtonTop}
          onPress={handleAddAversion}
        >
          <Text style={styles.addButtonTopText}>+ Add aversion</Text>
        </TouchableOpacity>

        <AversionList
          aversions={aversions}
          onEdit={handleEditAversion}
          onDelete={handleDeleteAversion}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Cravings</Text>
          <Text style={styles.sectionCount}>
            {cravings.length} {cravings.length === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButtonTop}
          onPress={handleAddCraving}
        >
          <Text style={styles.addButtonTopText}>+ Add craving</Text>
        </TouchableOpacity>

        <CravingList
          cravings={cravings}
          onEdit={handleEditCraving}
          onDelete={handleDeleteCraving}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Location</Text>
        <View style={styles.locationCard}>
          <View style={styles.locationRow}>
            <MapPin size={22} color={COLORS.primary.darkSlate} />
            <Text style={styles.locationText}>{locationLabel}</Text>
            {!isEditingLocation && (
              <TouchableOpacity onPress={() => setIsEditingLocation(true)}>
                <Text style={styles.locationEdit}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.locationHint}>
            Used to find nearby restaurants and delivery near you
          </Text>

          {isEditingLocation && (
            <View style={styles.locationEditor}>
              <TouchableOpacity
                style={styles.locationOption}
                onPress={handleUseGps}
                disabled={isSavingLocation}
              >
                {isSavingLocation ? (
                  <ActivityIndicator size="small" color={COLORS.primary.darkSlate} />
                ) : (
                  <Text style={styles.locationOptionText}>📍 Use my current location</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.locationOr}>or enter a city / ZIP</Text>

              <View style={styles.locationInputRow}>
                <TextInput
                  style={styles.locationInput}
                  value={manualLocationInput}
                  onChangeText={setManualLocationInput}
                  placeholder="City or ZIP code"
                  placeholderTextColor={COLORS.neutrals.gray[400]}
                  editable={!isSavingLocation}
                />
                <TouchableOpacity
                  style={styles.locationSave}
                  onPress={handleSaveManualLocation}
                  disabled={isSavingLocation}
                >
                  <Text style={styles.locationSaveText}>Save</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setIsEditingLocation(false);
                  setManualLocationInput('');
                }}
              >
                <Text style={styles.locationCancel}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Onboarding</Text>
        <TouchableOpacity style={styles.resetButton} onPress={handleResetOnboarding}>
          <View style={styles.resetButtonContent}>
            <RefreshCw size={20} color={COLORS.primary.darkSlate} style={styles.resetIcon} />
            <View style={styles.resetButtonTextContainer}>
              <Text style={styles.resetButtonText}>Redo Onboarding</Text>
              <Text style={styles.resetButtonSubtext}>Reset your preferences and start fresh</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.aboutCard}>
          <View style={styles.appHeader}>
            <Text style={styles.appName}>Crāvish</Text>
            <Text style={styles.tagline}>Helping your cravings make up their mind.</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.contentSection}>
            <Text style={styles.contentTitle}>Disclaimer</Text>
            <Disclaimer variant="full" style={styles.disclaimerCard} />
          </View>

          <View style={styles.divider} />

          <View style={styles.contentSection}>
            <Text style={styles.contentTitle}>Privacy</Text>
            <Text style={styles.privacyText}>
              Your data lives on your device. If you create an account, your cravings, aversions, likes, and history also sync to your private account so you can switch phones without losing them. We never sell or share your information.
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.contentSection}>
            <Text style={styles.contentTitle}>Terms</Text>
            <Text style={styles.privacyText}>
              Crāvish is for inspiration only and isn't medical advice. Ordering and delivery happen in third-party apps (DoorDash, Uber Eats, Instacart) under their own terms — we're not part of those transactions. Use of the app is at your own discretion.
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.footerSection}>
            <Text style={styles.version}>Version 1.0.0</Text>
          </View>
        </View>
      </View>

      <ConfirmationModal
        visible={isDeleteAccountModalVisible}
        title="Delete your account?"
        message="This permanently deletes your account and all synced data (cravings, aversions, likes, history) from our servers, and clears this device. This cannot be undone."
        confirmText="Delete forever"
        onConfirm={handleDeleteAccount}
        onCancel={() => setIsDeleteAccountModalVisible(false)}
      />

      <ConfirmationModal
        visible={isSignOutModalVisible}
        title="Sign out?"
        message="Your data stays saved to your account. You can sign back in anytime."
        confirmText="Sign out"
        onConfirm={handleSignOut}
        onCancel={() => setIsSignOutModalVisible(false)}
      />

      <ConfirmationModal
        visible={isResetModalVisible}
        title="Redo onboarding?"
        message="This will reset your aversions and location preferences. You'll go through the setup process again."
        confirmText="Redo"
        onConfirm={confirmResetOnboarding}
        onCancel={() => setIsResetModalVisible(false)}
      />

      <AddAversionSheet
        visible={isAddAversionSheetVisible}
        initialLabel={editingAversion?.label}
        initialIntensity={editingAversion?.intensity}
        onSave={handleSaveAversion}
        onCancel={() => {
          setIsAddAversionSheetVisible(false);
          setEditingAversion(null);
        }}
      />

      <AddCravingSheet
        visible={isAddCravingSheetVisible}
        initialLabel={editingCraving?.label}
        onSave={handleSaveCraving}
        onCancel={() => {
          setIsAddCravingSheetVisible(false);
          setEditingCraving(null);
        }}
      />

      <ConfirmationModal
        visible={!!deleteAversionId}
        title="Remove aversion?"
        message="This will stop hiding suggestions with this food or ingredient. You can always add it back later."
        confirmText="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteAversionId(null)}
      />

      <ConfirmationModal
        visible={!!deleteCravingId}
        title="Remove craving?"
        message="This will remove this craving from your list. You can always add it back later."
        confirmText="Remove"
        onConfirm={confirmDeleteCraving}
        onCancel={() => setDeleteCravingId(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.gray[500],
  },
  section: {
    padding: SPACING.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.neutrals.gray[200],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fonts.primary,
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.charcoal,
    letterSpacing: -0.3,
  },
  sectionCount: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[500],
  },
  aboutCardPlain: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.neutrals.gray[200],
    gap: SPACING.md,
  },
  aboutRowLast: {
    borderBottomWidth: 0,
  },
  aboutLabel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[500],
    width: 80,
  },
  aboutValue: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.charcoal,
    lineHeight: 20,
  },
  accountCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    marginTop: SPACING.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: 2,
  },
  accountSubtext: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    lineHeight: 18,
  },
  accountButton: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  accountButtonPrimary: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
  accountButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.gray[600],
  },
  accountButtonTextPrimary: {
    color: COLORS.white,
  },
  deleteAccountButton: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    minHeight: 36,
    justifyContent: 'center',
  },
  deleteAccountText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.error,
  },
  locationCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    marginTop: SPACING.md,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  locationText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.charcoal,
  },
  locationEdit: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.primary.darkSlate,
  },
  locationHint: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    marginTop: SPACING.xs,
  },
  locationEditor: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals.gray[100],
  },
  locationOption: {
    backgroundColor: COLORS.neutrals.gray[100],
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  locationOptionText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.charcoal,
  },
  locationOr: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[400],
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  locationInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  locationInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.charcoal,
  },
  locationSave: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  locationSaveText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.white,
  },
  locationCancel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
  },
  addButtonTop: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  addButtonTopText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.white,
  },
  resetButton: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  resetButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetIcon: {
    marginRight: SPACING.md,
  },
  resetButtonTextContainer: {
    flex: 1,
  },
  resetButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.primary.darkSlate,
    marginBottom: SPACING.xs,
  },
  resetButtonSubtext: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
  },
  // About section styles - Apple design standards
  aboutCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  appHeader: {
    padding: SPACING.lg,
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  appName: {
    fontFamily: TYPOGRAPHY.fonts.primary,
    fontSize: TYPOGRAPHY.sizes['2xl'],
    color: COLORS.neutrals.charcoal,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  tagline: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.neutrals.gray[200],
    marginHorizontal: SPACING.lg,
  },
  contentSection: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
  },
  contentTitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.sm,
  },
  disclaimerCard: {
    // Remove maxHeight to allow full height
  },
  privacyText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.charcoal,
    lineHeight: 20,
  },
  footerSection: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    alignItems: 'center',
  },
  version: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[400],
  },
});
