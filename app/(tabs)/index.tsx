import { View } from 'react-native';
import { CartButton } from '@/components/cart/CartButton';
import { CmsScreen } from '@/components/cms/CmsScreen';

/** Home tab: renders the CMS "home" page (no hard-coded store content). */
export default function HomeScreen() {
  return (
    <View className="flex-1">
      <CmsScreen slug="home" />
      {/* Floating cart button: stays in place while the page scrolls. */}
      <View className="absolute bottom-4 end-4 rounded-full border border-line bg-surface shadow-lg">
        <CartButton />
      </View>
    </View>
  );
}
