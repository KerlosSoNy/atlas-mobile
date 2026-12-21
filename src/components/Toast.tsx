import React from 'react';
import { Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  duration?: number;
  testID?: string;
}

const typeColors = {
  success: {
    container: '#34C759',
    icon: '#34C759',
  },
  error: {
    container: '#FF3B30',
    icon: '#FF3B30',
  },
  warning: {
    container: '#FF9500',
    icon: '#FF9500',
  },
  info: {
    container: '#007AFF',
    icon: '#007AFF',
  },
};

const typeIcons: Record<NonNullable<ToastProps['type']>, keyof typeof Ionicons.glyphMap> = {
  success: 'checkmark-circle',
  error: 'close-circle',
  warning: 'warning',
  info: 'information-circle',
};

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  visible,
  onVisibleChange,
  duration = 3000,
  testID,
}) => {
  const [opacity] = React.useState(new Animated.Value(0));

  const hideToast = React.useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onVisibleChange(false);
    });
  }, [opacity, onVisibleChange]);

  React.useEffect(() => {
    if (!visible) return;
    Animated.timing(opacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(hideToast, duration);
    return () => clearTimeout(timer);
  }, [visible, duration, hideToast, opacity]);

  if (!visible) return null;

  const colors = typeColors[type];

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.toast,
        { backgroundColor: colors.container },
        { opacity },
      ]}
    >
      <Ionicons
        name={typeIcons[type]}
        size={20}
        color="#FFFFFF"
        style={styles.icon}
      />
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity onPress={hideToast} style={styles.closeButton}>
        <Ionicons name="close" size={18} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  icon: {
    marginRight: 8,
  },
  message: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    padding: 4,
  },
});

export default Toast;