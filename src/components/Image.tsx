import React, { useState } from 'react';
import { Image as RNImage, ActivityIndicator, StyleSheet, View, ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ImageProps {
  source: ImageSourcePropType;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  testID?: string;
  placeholder?: React.ReactNode;
}

export const Image: React.FC<ImageProps> = ({
  source,
  style,
  resizeMode = 'cover',
  testID,
  placeholder,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <View style={[styles.container, style as StyleProp<any>]}>
      {loading && !error && (
        <View style={styles.loadingContainer}>
          {placeholder || <ActivityIndicator size="large" color="#007AFF" />}
        </View>
      )}
      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="image-outline" size={48} color="#8E8E93" />
        </View>
      )}
      <RNImage
        testID={testID}
        source={source}
        style={[styles.image, style]}
        resizeMode={resizeMode}
        onLoadStart={() => {
          setLoading(true);
          setError(false);
        }}
        onLoad={() => {
          setLoading(false);
          setError(false);
        }}
        onError={() => {
          setLoading(false);
          setError(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default Image;