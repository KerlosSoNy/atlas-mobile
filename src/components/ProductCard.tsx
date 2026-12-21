import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from './Image';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Product } from '@/types';
import Button from './Button';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onAddToFavorites: (product: Product) => void;
  onRemoveFromFavorites: (product: Product) => void;
  isFavorite?: boolean;
  inCart?: boolean;
  testID?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onAddToFavorites,
  onRemoveFromFavorites,
  isFavorite = false,
  inCart = false,
  testID,
}) => {
  const { t } = useTranslation('common');

  const renderPrice = () => {
    const price = product.discounted_price || product.price;
    const discountedPrice = product.discounted_price;
    const originalPrice = product.price;

    if (discountedPrice && discountedPrice < originalPrice) {
      return (
        <View style={styles.priceContainer}>
          <Text style={styles.discountedPrice}>{price} EGP</Text>
          <Text style={styles.originalPrice}>{originalPrice} EGP</Text>
        </View>
      );
    }
    return <Text style={styles.price}>{price} EGP</Text>;
  };

  return (
    <TouchableOpacity testID={testID} style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.cover_image || product.images?.[0] || 'https://via.placeholder.com/150' }}
          style={styles.image}
          resizeMode="cover"
        />
        {product.stock === 0 && (
          <View style={styles.outOfStockBadge}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.category}>{product.category}</Text>

        <View style={styles.priceRow}>
          {renderPrice()}
        </View>

        <View style={styles.actionsRow}>
          <Button
            title={t('addToCart', 'Add to cart')}
            onPress={() => onAddToCart(product)}
            variant={inCart ? 'secondary' : 'primary'}
            size="sm"
            disabled={inCart || product.stock === 0}
            icon={inCart ? 'bag-check' : 'bag-add'}
            testID={`add-to-cart-${product.id}`}
          />

          {isFavorite ? (
            <TouchableOpacity
              onPress={() => onRemoveFromFavorites(product)}
              style={styles.favoriteButton}
              testID={`remove-favorite-${product.id}`}
            >
              <Ionicons name="heart" size={24} color="#FF3B30" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => onAddToFavorites(product)}
              style={styles.favoriteButton}
              testID={`add-favorite-${product.id}`}
            >
              <Ionicons name="heart-outline" size={24} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E9',
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageContainer: {
    position: 'relative',
    aspectRatio: 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  outOfStockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  discountedPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  originalPrice: {
    fontSize: 14,
    color: '#8E8E93',
    textDecorationColor: '#8E8E93',
    textDecorationLine: 'line-through',
    textDecorationStyle: 'solid',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  favoriteButton: {
    padding: 8,
  },
});

export default ProductCard;