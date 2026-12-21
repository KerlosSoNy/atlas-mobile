import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void | Promise<void>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  testID?: string;
}

const sizeStyles = {
  sm: {
    height: 36,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  md: {
    height: 44,
    paddingHorizontal: 20,
    fontSize: 16,
  },
  lg: {
    height: 52,
    paddingHorizontal: 24,
    fontSize: 18,
  },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  testID,
}) => {
  const handlePress = async () => {
    if (!disabled && !loading) {
      await onPress();
    }
  };

  const containerStyle = [
    styles.buttonContainer,
    variantStyles[variant].container,
    { height: sizeStyles[size].height, paddingHorizontal: sizeStyles[size].paddingHorizontal },
    disabled && styles.disabled,
  ];

  const textStyle = [
    styles.buttonText,
    variantStyles[variant].text,
    { fontSize: sizeStyles[size].fontSize },
  ];

  return (
    <TouchableOpacity
      testID={testID}
      style={containerStyle}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : '#007AFF'}
        />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={size === 'lg' ? 20 : size === 'md' ? 18 : 16}
              color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : '#007AFF'}
              style={styles.iconLeft}
            />
          )}
          <Text style={textStyle}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={size === 'lg' ? 20 : size === 'md' ? 18 : 16}
              color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : '#007AFF'}
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  // Primary button styles
  primaryContainer: {
    backgroundColor: '#007AFF',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  // Secondary button styles
  secondaryContainer: {
    backgroundColor: '#F2F2F7',
  },
  secondaryText: {
    color: '#000000',
  },
  // Outline button styles
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  outlineText: {
    color: '#007AFF',
  },
  // Ghost button styles
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: '#007AFF',
  },
  // Danger button styles
  dangerContainer: {
    backgroundColor: '#FF3B30',
  },
  dangerText: {
    color: '#FFFFFF',
  },
});

const variantStyles = {
  primary: {
    container: styles.primaryContainer,
    text: styles.primaryText,
  },
  secondary: {
    container: styles.secondaryContainer,
    text: styles.secondaryText,
  },
  outline: {
    container: styles.outlineContainer,
    text: styles.outlineText,
  },
  ghost: {
    container: styles.ghostContainer,
    text: styles.ghostText,
  },
  danger: {
    container: styles.dangerContainer,
    text: styles.dangerText,
  },
};

export default Button;