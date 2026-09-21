import { Tabs } from 'expo-router';
import { COLORS } from '../../lib/theme';
import { View, Text, type ColorValue } from 'react-native';

const TabIcon = ({ name, color, focused }: { name: string; color: ColorValue; focused: boolean }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
    <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5, color }}>{name}</Text>
    {focused && (
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color, marginTop: 4 }} />
    )}
  </View>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.gray200,
          elevation: 0,
          height: 80,
        },
        tabBarActiveTintColor: COLORS.black,
        tabBarInactiveTintColor: COLORS.gray400,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => <TabIcon name="🏠" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="catalog"
        options={{
          title: 'Catalog',
          tabBarIcon: ({ color, focused }) => <TabIcon name="📚" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => <TabIcon name="👤" color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
