import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '@/hooks/useFavorites';
import { useThemeColors } from '@/lib/theme';

type Props = {
  productId: string;
  addLabel: string;
  removeLabel: string;
  className?: string;
  size?: number;
};

/**
 * Heart toggle for one product, like the web's FavoriteButton.
 * Shown only to signed-in customers: guests (and the moment the token is
 * still being read) get nothing.
 */
export function FavoriteButton({ productId, addLabel, removeLabel, className, size = 18 }: Props) {
  const colors = useThemeColors();
  const { signedIn, isFavorite, toggle, pendingId } = useFavorites();
  if (!signedIn) return null;

  const active = isFavorite(productId);
  const busy = pendingId === productId;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? removeLabel : addLabel}
      accessibilityState={{ selected: active, busy }}
      disabled={busy}
      hitSlop={8}
      // The cards are links: stop the press from opening the product.
      onPress={(e) => {
        e.stopPropagation();
        void toggle(productId);
      }}
      className={`items-center justify-center rounded-full bg-background p-2 ${busy ? 'opacity-50' : ''} ${className ?? ''}`}
    >
      {/* Raw hex = the `primary` / `ink` tokens in tailwind.config.js. */}
      <Ionicons name={active ? 'heart' : 'heart-outline'} size={size} color={active ? colors.primary : colors.ink} />
    </Pressable>
  );
}
