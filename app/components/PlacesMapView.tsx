import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS } from '../constants';
import type { DishSuggestion, PlaceResult } from '../types';
import { usePlaces } from '../hooks/usePlaces';

interface PlacesMapViewProps {
  dish: DishSuggestion;
  onBack: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PlaceCard: React.FC<{ place: PlaceResult; onPress: () => void; isSelected: boolean }> = ({
  place,
  onPress,
  isSelected,
}) => {
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    return (
      <View style={placeCardStyles.starContainer}>
        {Array(fullStars)
          .fill(null)
          .map((_, i) => (
            <Text key={`full-${i}`} style={placeCardStyles.star}>
              ⭐
            </Text>
          ))}
        {hasHalf && <Text style={placeCardStyles.star}>⭐</Text>}
        {Array(emptyStars)
          .fill(null)
          .map((_, i) => (
            <Text key={`empty-${i}`} style={placeCardStyles.starEmpty}>
              ☆
            </Text>
          ))}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={[placeCardStyles.card, isSelected && placeCardStyles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={placeCardStyles.header}>
        <Text style={placeCardStyles.name} numberOfLines={1}>
          {place.name}
        </Text>
        <View style={placeCardStyles.typeBadge}>
          <Text style={placeCardStyles.typeText}>{place.type}</Text>
        </View>
      </View>

      <View style={placeCardStyles.ratingRow}>
        {renderStars(place.rating)}
        <Text style={placeCardStyles.ratingText}>{place.rating.toFixed(1)}</Text>
      </View>

      <View style={placeCardStyles.footer}>
        <Text style={placeCardStyles.distance}>{place.distance}</Text>
        <Text style={placeCardStyles.directionsLink}>Directions →</Text>
      </View>
    </TouchableOpacity>
  );
};

const placeCardStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginRight: SPACING.md,
    width: 200,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardSelected: {
    borderColor: COLORS.primary.darkSlate,
  },
  header: {
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: `${COLORS.primary.darkSlate}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
    borderRadius: RADIUS.sm,
  },
  typeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  starContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 12,
  },
  starEmpty: {
    fontSize: 12,
    opacity: 0.3,
  },
  ratingText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals.gray[100],
  },
  distance: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  directionsLink: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

// Mock Map Component - displays a visual representation of places
const MockMap: React.FC<{
  places: PlaceResult[];
  selectedPlaceId: string | null;
  onPlaceSelect: (id: string) => void;
}> = ({ places, selectedPlaceId, onPlaceSelect }) => {
  return (
    <View style={mapStyles.container}>
      {/* Map Background */}
      <View style={mapStyles.mapBackground}>
        {/* Grid lines to simulate map */}
        <View style={mapStyles.gridContainer}>
          {Array(5)
            .fill(null)
            .map((_, i) => (
              <View key={`h-${i}`} style={[mapStyles.gridLineH, { top: `${(i + 1) * 20}%` }]} />
            ))}
          {Array(5)
            .fill(null)
            .map((_, i) => (
              <View key={`v-${i}`} style={[mapStyles.gridLineV, { left: `${(i + 1) * 20}%` }]} />
            ))}
        </View>

        {/* User location marker */}
        <View style={mapStyles.userLocation}>
          <View style={mapStyles.userLocationDot} />
          <View style={mapStyles.userLocationPulse} />
        </View>

        {/* Place markers */}
        {places.map((place, index) => {
          // Generate pseudo-random positions based on place id
          const idSum = place.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const top = 15 + ((idSum * 13) % 60);
          const left = 10 + ((idSum * 7) % 70);
          const isSelected = selectedPlaceId === place.id;

          return (
            <TouchableOpacity
              key={place.id}
              style={[
                mapStyles.marker,
                { top: `${top}%`, left: `${left}%` },
                isSelected && mapStyles.markerSelected,
              ]}
              onPress={() => onPlaceSelect(place.id)}
            >
              <View style={[mapStyles.markerPin, isSelected && mapStyles.markerPinSelected]}>
                <Text style={mapStyles.markerEmoji}>📍</Text>
              </View>
              {isSelected && (
                <View style={mapStyles.markerLabel}>
                  <Text style={mapStyles.markerLabelText} numberOfLines={1}>
                    {place.name}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Map overlay info */}
      <View style={mapStyles.overlay}>
        <Text style={mapStyles.overlayText}>
          {places.length} {places.length === 1 ? 'place' : 'places'} nearby
        </Text>
      </View>
    </View>
  );
};

const mapStyles = StyleSheet.create({
  container: {
    height: 300,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  mapBackground: {
    flex: 1,
    backgroundColor: '#E8F4E8',
    position: 'relative',
  },
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  userLocation: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -12,
    marginTop: -12,
  },
  userLocationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary.darkSlate,
    borderWidth: 3,
    borderColor: COLORS.white,
    zIndex: 2,
  },
  userLocationPulse: {
    position: 'absolute',
    top: -8,
    left: -8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${COLORS.primary.darkSlate}30`,
    zIndex: 1,
  },
  marker: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
  markerSelected: {
    zIndex: 20,
  },
  markerPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  markerPinSelected: {
    backgroundColor: COLORS.primary.darkSlate,
    transform: [{ scale: 1.1 }],
  },
  markerEmoji: {
    fontSize: 18,
  },
  markerLabel: {
    position: 'absolute',
    top: -28,
    backgroundColor: COLORS.neutrals.charcoal,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    minWidth: 100,
  },
  markerLabelText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  overlayText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

export const PlacesMapView: React.FC<PlacesMapViewProps> = ({ dish, onBack }) => {
  const insets = useSafeAreaInsets();
  const { places, isLoading, hasLocation, error } = usePlaces({ dish, enabled: true });
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  const handleOpenMap = useCallback(async (place: PlaceResult) => {
    const query = encodeURIComponent(place.name);
    const url = Platform.select({
      ios: `maps://?q=${query}&ll=${place.lat},${place.lng}`,
      android: `geo:${place.lat},${place.lng}?q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`,
    });

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Could not open maps app');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not open maps app');
    }
  }, []);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Finding Places...' }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
          <Text style={styles.loadingText}>Finding nearby restaurants...</Text>
          <Text style={styles.loadingSubtext}>Looking for {dish.name}</Text>
        </View>
      </View>
    );
  }

  if (!hasLocation) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Location Needed' }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>📍</Text>
          <Text style={styles.errorTitle}>Location not set</Text>
          <Text style={styles.errorText}>
            We need your location to find nearby restaurants. Please set your location in your profile.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (error || places.length === 0) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'No Places Found' }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🔍</Text>
          <Text style={styles.errorTitle}>No places found</Text>
          <Text style={styles.errorText}>
            We couldn't find any nearby restaurants for {dish.name}. Try searching for a different
            dish or expanding your search radius in settings.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const selectedPlace = places.find((p) => p.id === selectedPlaceId);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Nearby Restaurants',
          headerLeft: () => (
            <TouchableOpacity onPress={onBack} style={styles.navButton}>
              <Text style={styles.navButtonText}>← Back</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(SPACING.xl, insets.bottom) },
        ]}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{dish.name}</Text>
          <Text style={styles.headerSubtitle}>{places.length} places nearby</Text>
        </View>

        {/* Map Visualization */}
        <MockMap places={places} selectedPlaceId={selectedPlaceId} onPlaceSelect={setSelectedPlaceId} />

        {/* Selected Place Detail */}
        {selectedPlace && (
          <View style={styles.detailContainer}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailName}>{selectedPlace.name}</Text>
              <View style={styles.detailTypeBadge}>
                <Text style={styles.detailTypeText}>{selectedPlace.type}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailRating}>⭐ {selectedPlace.rating.toFixed(1)}</Text>
              <Text style={styles.detailDistance}>{selectedPlace.distance}</Text>
            </View>
            <TouchableOpacity
              style={styles.directionsButton}
              onPress={() => handleOpenMap(selectedPlace)}
            >
              <Text style={styles.directionsButtonText}>Get Directions</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Places List */}
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>All Places</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listScrollContent}
          >
            {places.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                onPress={() => {
                  setSelectedPlaceId(place.id);
                  handleOpenMap(place);
                }}
                isSelected={selectedPlaceId === place.id}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  navButton: {
    paddingHorizontal: SPACING.md,
  },
  navButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.lg,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  loadingSubtext: {
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 24,
  },
  backButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
  },
  backButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  detailContainer: {
    margin: SPACING.lg,
    marginTop: 0,
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  detailName: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginRight: SPACING.sm,
  },
  detailTypeBadge: {
    backgroundColor: `${COLORS.primary.darkSlate}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
    borderRadius: RADIUS.sm,
  },
  detailTypeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  detailRating: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  detailDistance: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  directionsButton: {
    backgroundColor: COLORS.primary.darkSlate,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  directionsButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  listContainer: {
    marginTop: SPACING.lg,
  },
  listTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  listScrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
});
