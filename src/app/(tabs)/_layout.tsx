import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { type ColorValue, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

type TabIconName = 'hanger' | 'sparkles' | 'clock';

function TabIcon({ name, color }: { name: TabIconName; color: ColorValue }) {
  const symbolName = {
    hanger: { ios: 'hanger', android: 'checkroom', web: 'hanger' },
    sparkles: { ios: 'plus.circle.fill', android: 'add_circle', web: 'plus.circle.fill' },
    clock: { ios: 'clock', android: 'history', web: 'clock' },
  }[name] as React.ComponentProps<typeof SymbolView>['name'];

  return <SymbolView name={symbolName} tintColor={String(color)} size={22} />;
}

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 86,
          paddingTop: 8,
          paddingBottom: 24,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="wardrobe"
        options={{
          title: '衣橱',
          tabBarIcon: ({ color }) => <TabIcon name="hanger" color={color} />,
        }}
      />
      <Tabs.Screen
        name="upload"
        options={{
          title: '上传单品',
          tabBarIcon: ({ color }) => <TabIcon name="sparkles" color={color} />,
        }}
      />
    </Tabs>
  );
}
