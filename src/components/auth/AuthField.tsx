import { Text, TextInput, View } from 'react-native';
import { useThemeColors } from '@/lib/theme';

interface FieldProps {
  value: string;
  onChangeText: (v: string) => void;
  onBlur: () => void;
  placeholder: string;
  error?: string;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad';
  autoComplete?: 'name' | 'tel' | 'one-time-code';
  maxLength?: number;
  center?: boolean;
}

export function AuthField({ error, center, ...props }: FieldProps) {
  const colors = useThemeColors();
  return (
    <View className="mb-4">
      <TextInput
        {...props}
        placeholderTextColor={colors.iconMuted}
        textContentType={
          props.autoComplete === 'tel'
            ? 'telephoneNumber'
            : props.autoComplete === 'one-time-code'
              ? 'oneTimeCode'
              : props.autoComplete === 'name'
                ? 'name'
                : 'none'
        }
        className={`h-12 rounded-xl border bg-background px-4 text-base text-ink ${
          error ? 'border-danger' : 'border-line'
        } ${center ? 'text-center tracking-[8px]' : 'text-start'}`}
      />
      {error ? <Text className="mt-1 text-start text-sm text-danger">{error}</Text> : null}
    </View>
  );
}
