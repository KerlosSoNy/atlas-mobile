import { Pressable, Text, View } from 'react-native';

export function RewardsTabs<K extends string>({ tabs, active, onChange }: { tabs: { key: K; label: string }[]; active: K; onChange: (k: K) => void }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {tabs.map((tab) => {
        const on = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(tab.key)}
            className={`rounded-full border px-3 py-1.5 ${on ? 'border-primary bg-primary' : 'border-line bg-background'}`}
          >
            <Text className={`text-sm font-medium ${on ? 'text-white' : 'text-ink'}`}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
