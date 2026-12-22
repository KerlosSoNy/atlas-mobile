import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useThemeColors } from '@/lib/theme';

export default function TabLayout() {
  const { t } = useTranslation('nav');
  const { t: tAuth } = useTranslation('auth');
  const signedIn = useIsSignedIn();
  const colors = useThemeColors();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        },
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home' as keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'index':
              iconName = 'home';
              break;
            case 'shop':
              iconName = 'bag';
              break;
            case 'stationery':
              iconName = 'pencil';
              break;
            case 'track':
              iconName = 'cube';
              break;
            case 'profile':
              iconName = 'person';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color as string} />;
        },
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('links.home', 'Home'),
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: t('links.bookShop', 'Book Shop'),
        }}
      />
      <Tabs.Screen
        name="stationery"
        options={{
          title: t('links.stationery', 'Stationery'),
        }}
      />
      <Tabs.Screen
        name="search"
        // Search opens from the icon on Home (the listings have their own search bar).
        options={{ href: null }}
      />
      <Tabs.Screen
        name="track"
        options={{
          title: t('orderTracking'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          // As the web header: "Sign In" for guests, "My Account" when signed in.
          title: signedIn ? tAuth('myAccount') : tAuth('signIn'),
        }}
      />
    </Tabs>
  );
}