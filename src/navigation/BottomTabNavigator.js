import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../theme/colors';

import HomeScreen          from '../screens/home/HomeScreen';
import BrowseScreen        from '../screens/home/BrowseScreen';
import CreateListingScreen from '../screens/crops/CreateListingScreen';
import OrdersScreen        from '../screens/orders/OrdersScreen';
import ProfileScreen       from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home:    { emoji: '🏠', label: 'Home'    },
  Browse:  { emoji: '🔍', label: 'Browse'  },
  Post:    { emoji: '➕', label: 'Post'    },
  Orders:  { emoji: '📦', label: 'Orders'  },
  Profile: { emoji: '👤', label: 'Profile' },
};

function TabIcon({ name, focused }) {
  const { emoji } = TAB_ICONS[name];
  const isPost = name === 'Post';

  if (isPost) {
    return (
      <View style={styles.postIconWrap}>
        <Text style={styles.postIconEmoji}>{emoji}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Text style={styles.iconEmoji}>{emoji}</Text>
    </View>
  );
}

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textFaint,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: COLORS.primaryDark,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          height: 70,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen} />
      <Tab.Screen name="Browse"  component={BrowseScreen} />
      <Tab.Screen
        name="Post"
        component={CreateListingScreen}
        options={{ tabBarLabel: 'Post' }}
      />
      <Tab.Screen name="Orders"  component={OrdersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 36, height: 36, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: COLORS.primaryLight },
  iconEmoji: { fontSize: 20 },
  postIconWrap: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  postIconEmoji: { fontSize: 22 },
});
