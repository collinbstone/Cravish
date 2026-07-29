import { Linking } from 'react-native';

// Deep links into delivery apps. These are universal/web links: on a phone
// with the app installed they open the app, otherwise the mobile site.
// The user completes the order in the delivery app itself.

export type DeliveryProvider = 'doordash' | 'ubereats' | 'instacart';

export interface DeliveryProviderInfo {
  id: DeliveryProvider;
  label: string;
  emoji: string;
  description: string;
}

export const RESTAURANT_PROVIDERS: DeliveryProviderInfo[] = [
  {
    id: 'doordash',
    label: 'DoorDash',
    emoji: '🛵',
    description: 'Search restaurants delivering this near you',
  },
  {
    id: 'ubereats',
    label: 'Uber Eats',
    emoji: '🚗',
    description: 'Find this dish on Uber Eats',
  },
];

export const GROCERY_PROVIDER: DeliveryProviderInfo = {
  id: 'instacart',
  label: 'Instacart',
  emoji: '🛒',
  description: 'Get ingredients delivered to make it at home',
};

export function buildDeliveryUrl(provider: DeliveryProvider, query: string): string {
  const q = encodeURIComponent(query.trim());
  switch (provider) {
    case 'doordash':
      return `https://www.doordash.com/search/store/${q}`;
    case 'ubereats':
      return `https://www.ubereats.com/search?q=${q}`;
    case 'instacart':
      return `https://www.instacart.com/store/s?k=${q}`;
  }
}

export async function openDeliverySearch(
  provider: DeliveryProvider,
  query: string
): Promise<boolean> {
  const url = buildDeliveryUrl(provider, query);
  try {
    await Linking.openURL(url);
    return true;
  } catch (error) {
    console.error(`Error opening ${provider} link:`, error);
    return false;
  }
}
