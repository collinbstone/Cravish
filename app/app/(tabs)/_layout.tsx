import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Clock, User, Heart, ShoppingBasket } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, BRAND, SPACING } from '../../constants';

function TabIcon({ Icon, color }: { Icon: typeof Home; color: string }) {
  return (
    <View style={styles.iconContainer}>
      <Icon size={22} color={color} strokeWidth={2} />
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  // Web has no safe-area inset, so guarantee breathing room below the
  // labels; native keeps the device inset (home indicator etc).
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'web' ? 10 : 0);
  const tabBarHeight = 62 + bottomPad;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary.darkSlate,
        tabBarInactiveTintColor: COLORS.neutrals.gray[400],
        tabBarStyle: [styles.tabBar, { height: tabBarHeight, paddingBottom: bottomPad }],
        tabBarLabelStyle: styles.tabBarLabel,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabIcon Icon={Home} color={color} />,
          headerTitle: BRAND.name,
          tabBarAccessibilityLabel: 'Home tab',
        }}
      />
      <Tabs.Screen
        name="grocery"
        options={{
          title: 'Grocery',
          tabBarIcon: ({ color }) => <TabIcon Icon={ShoppingBasket} color={color} />,
          headerTitle: 'Grocery Run',
          tabBarAccessibilityLabel: 'Grocery tab',
        }}
      />
      <Tabs.Screen
        name="likes"
        options={{
          title: 'Likes',
          tabBarIcon: ({ color }) => <TabIcon Icon={Heart} color={color} />,
          headerTitle: 'My Likes',
          tabBarAccessibilityLabel: 'Likes tab',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => <TabIcon Icon={Clock} color={color} />,
          headerTitle: 'My History',
          tabBarAccessibilityLabel: 'History tab',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon Icon={User} color={color} />,
          headerTitle: 'Profile',
          tabBarAccessibilityLabel: 'Profile tab',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopColor: COLORS.neutrals.gray[200],
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  tabBarLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    marginTop: 2,
  },
  header: {
    backgroundColor: COLORS.background,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
  },
});
