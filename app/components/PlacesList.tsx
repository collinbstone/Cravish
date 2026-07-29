import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../constants';
import type { PlaceResult } from '../types';

interface PlaceCardProps {
  place: PlaceResult;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place }) => {
  const handleOpenMap = async () => {
    // Create a universal maps URL that will open the device's default maps app
    const query = encodeURIComponent(place.name);
    const url = Platform.select({
      ios: `maps://?q=${query}`,
      android: `geo://?q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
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
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    return (
      <View style={styles.starContainer}>
        {Array(fullStars).fill(null).map((_, i) => (
          <Text key={`full-${i}`} style={styles.star}>⭐</Text>
        ))}
        {hasHalf && <Text style={styles.star}>⭐</Text>}
        {Array(emptyStars).fill(null).map((_, i) => (
          <Text key={`empty-${i}`} style={styles.starEmpty}>☆</Text>
        ))}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handleOpenMap}
      activeOpacity={0.7}
      accessible={true}
      accessibilityLabel={`${place.name}, ${place.type}, rated ${place.rating} stars, ${place.distance} away`}
      accessibilityRole="button"
      accessibilityHint="Opens in maps app"
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.nameContainer}>
            <Text style={styles.name} numberOfLines={1}>
              {place.name}
            </Text>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{place.type}</Text>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            {renderStars(place.rating)}
            <Text style={styles.ratingText}>{place.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.distance}>{place.distance}</Text>
          <Text style={styles.mapLink}>Open in Maps →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface PlacesListProps {
  places: PlaceResult[];
  isLoading?: boolean;
  dishName?: string;
}

export const PlacesList: React.FC<PlacesListProps> = ({
  places,
  isLoading = false,
  dishName,
}) => {
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Nearby places</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.primary.darkSlate} />
          <Text style={styles.loadingText}>Finding nearby spots...</Text>
        </View>
      </View>
    );
  }

  if (places.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Nearby places</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyTitle}>No places found</Text>
          <Text style={styles.emptyText}>
            {dishName
              ? `Couldn't find nearby spots for ${dishName}`
              : 'Try adjusting your location preferences'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Nearby places</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {places.map(place => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
  },
  header: {
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  headerText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    minWidth: 200,
    maxWidth: 220,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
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
  cardContent: {
    padding: SPACING.md,
  },
  cardHeader: {
    marginBottom: SPACING.sm,
  },
  nameContainer: {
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
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs / 2,
  },
  starContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: TYPOGRAPHY.sizes.xs,
  },
  starEmpty: {
    fontSize: TYPOGRAPHY.sizes.xs,
    opacity: 0.3,
  },
  ratingText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    marginLeft: SPACING.xs / 2,
  },
  cardFooter: {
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
  mapLink: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  emptyContainer: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    marginHorizontal: SPACING.xl,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
});
