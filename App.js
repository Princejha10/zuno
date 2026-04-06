import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { createUser, MOCK_USER, trackUserPresence } from './services/firebaseService';
import { COLORS } from './theme';

import HomeScreen from './screens/HomeScreen';
import GroupsScreen from './screens/GroupsScreen';
import CompanionScreen from './screens/CompanionScreen';
import ProfileScreen from './screens/ProfileScreen';
import SocialScreen from './screens/SocialScreen'; // Replaced WorldChatScreen

const Tab = createBottomTabNavigator();

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const setupUser = async () => {
      try {
        await createUser(MOCK_USER.id, MOCK_USER);
        trackUserPresence(MOCK_USER.id); // Triggers online/offline presence tracking
        setIsReady(true);
      } catch (e) {
        console.error("Error setting up user:", e);
      }
    };
    setupUser();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 10, color: COLORS.textDark }}>Initializing App...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          initialRouteName="Home"
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: COLORS.surface },
            headerTintColor: COLORS.primary,
            headerTitleStyle: { fontWeight: 'bold' },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textLight,
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopWidth: 0,
              elevation: 10,
            },
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;
              if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
              else if (route.name === 'Groups') iconName = focused ? 'people' : 'people-outline';
              else if (route.name === 'Rides') iconName = focused ? 'car' : 'car-outline';
              else if (route.name === 'Social') iconName = focused ? 'planet' : 'planet-outline';
              else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Companion' }} />
          <Tab.Screen name="Groups" component={GroupsScreen} />
          <Tab.Screen name="Rides" component={CompanionScreen} options={{ title: 'Rides' }} />
          <Tab.Screen name="Social" component={SocialScreen} options={{ title: 'Social' }} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
