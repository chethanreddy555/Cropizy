import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

// Auth
import SplashScreen    from './src/screens/auth/SplashScreen';
import LanguageScreen  from './src/screens/auth/LanguageScreen';
import OTPLoginScreen  from './src/screens/auth/OTPLoginScreen';
import SignupScreen    from './src/screens/auth/SignupScreen';

// Main App
import BottomTabNavigator from './src/navigation/BottomTabNavigator';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor="#1A6B3C" />
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        <Stack.Screen name="Splash"   component={SplashScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="OTPLogin" component={OTPLoginScreen} />
        <Stack.Screen name="Signup"   component={SignupScreen} />
        <Stack.Screen name="MainApp"  component={BottomTabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
