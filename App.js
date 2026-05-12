import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// ── Context Providers ─────────────────────────────────
import { AuthProvider, useAuth }  from './src/context/AuthContext';
import { UserProvider }           from './src/context/UserContext';
import { AppProvider }            from './src/context/AppContext';

// ── Auth Screens ──────────────────────────────────────
import SplashScreen           from './src/screens/auth/SplashScreen';
import LanguageScreen         from './src/screens/auth/LanguageScreen';
import OTPLoginScreen         from './src/screens/auth/OTPLoginScreen';
import SignupScreen           from './src/screens/auth/SignupScreen';

// ── Main Navigation ───────────────────────────────────
import BottomTabNavigator     from './src/navigation/BottomTabNavigator';

// ── Crop Screens ──────────────────────────────────────
import CropDetailScreen        from './src/screens/crops/CropDetailScreen';
import CreateRequestScreen     from './src/screens/crops/CreateRequestScreen';
import MandiPriceScreen        from './src/screens/crops/MandiPriceScreen';
import ContractFarmingScreen   from './src/screens/crops/ContractFarmingScreen';
import CropStorageScreen       from './src/screens/crops/CropStorageScreen';
import MyListingsScreen        from './src/screens/crops/MyListingsScreen';
import GroupSellingScreen      from './src/screens/crops/GroupSellingScreen';

// ── Livestock Screens ─────────────────────────────────
import LivestockDetailScreen   from './src/screens/livestock/LivestockDetailScreen';
import AnimalHealthCardScreen  from './src/screens/livestock/AnimalHealthCardScreen';
import VetSupportScreen        from './src/screens/livestock/VetSupportScreen';
import FeedMarketplaceScreen   from './src/screens/livestock/FeedMarketplaceScreen';
import DairySupportScreen      from './src/screens/livestock/DairySupportScreen';
import BreedingServicesScreen  from './src/screens/livestock/BreedingServicesScreen';

// ── Organic Screens ───────────────────────────────────
import OrganicHomeScreen       from './src/screens/organic/OrganicHomeScreen';
import FarmBoxScreen           from './src/screens/organic/FarmBoxScreen';

// ── Vendor Screens ────────────────────────────────────
import VendorRegistrationScreen  from './src/screens/vendor/VendorRegistrationScreen';
import VendorDashboardScreen     from './src/screens/vendor/VendorDashboardScreen';
import BulkOrderScreen           from './src/screens/vendor/BulkOrderScreen';
import RecurringSupplyScreen     from './src/screens/vendor/RecurringSupplyScreen';

// ── Matches & Notifications ───────────────────────────
import MatchesScreen           from './src/screens/matches/MatchesScreen';
import NotificationsScreen     from './src/screens/notifications/NotificationsScreen';

// ── Transport ─────────────────────────────────────────
import TransportBookingScreen       from './src/screens/transport/TransportBookingScreen';
import TransporterRegistrationScreen from './src/screens/transport/TransporterRegistrationScreen';
import MyBookingsScreen             from './src/screens/transport/MyBookingsScreen';

// ── Orders ────────────────────────────────────────────
import OrderDetailScreen       from './src/screens/orders/OrderDetailScreen';

// ── Profile ───────────────────────────────────────────
import EditProfileScreen       from './src/screens/profile/EditProfileScreen';
import MyRequestsScreen        from './src/screens/profile/MyRequestsScreen';
import EarningsScreen          from './src/screens/profile/EarningsScreen';

// ── Misc / Tools ──────────────────────────────────────
import AIDiseaseScanner        from './src/screens/misc/AIDiseaseScanner';
import RateReviewScreen        from './src/screens/misc/RateReviewScreen';
import DisputeScreen           from './src/screens/misc/DisputeScreen';
import ExportDocScreen         from './src/screens/misc/ExportDocScreen';

const Stack = createStackNavigator();

/* ─── Loading Screen ────────────────────────────────── */
function LoadingScreen() {
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color="#1A6B3C" />
      <Text style={styles.loadingTxt}>Cropizy</Text>
    </View>
  );
}

/* ─── Root Navigator (auth-aware) ───────────────────── */
function RootNavigator() {
  const { isLoading, isAuthenticated, isProfileComplete } = useAuth();

  if (isLoading) return <LoadingScreen />;

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? (isProfileComplete ? 'MainApp' : 'Signup') : 'Splash'}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      {/* ── Auth Flow ── */}
      <Stack.Screen name="Splash"    component={SplashScreen} />
      <Stack.Screen name="Language"  component={LanguageScreen} />
      <Stack.Screen name="OTPLogin"  component={OTPLoginScreen} />
      <Stack.Screen name="Signup"    component={SignupScreen} />

      {/* ── Main App (Bottom Tabs) ── */}
      <Stack.Screen name="MainApp"   component={BottomTabNavigator} />

      {/* ── Crop Screens ── */}
      <Stack.Screen name="CropDetail"       component={CropDetailScreen} />
      <Stack.Screen name="CreateRequest"    component={CreateRequestScreen} />
      <Stack.Screen name="MandiPrice"       component={MandiPriceScreen} />
      <Stack.Screen name="ContractFarming"  component={ContractFarmingScreen} />
      <Stack.Screen name="CropStorage"      component={CropStorageScreen} />
      <Stack.Screen name="MyListings"       component={MyListingsScreen} />
      <Stack.Screen name="GroupSelling"     component={GroupSellingScreen} />

      {/* ── Livestock Screens ── */}
      <Stack.Screen name="LivestockDetail"   component={LivestockDetailScreen} />
      <Stack.Screen name="AnimalHealthCard"  component={AnimalHealthCardScreen} />
      <Stack.Screen name="VetSupport"        component={VetSupportScreen} />
      <Stack.Screen name="FeedMarketplace"   component={FeedMarketplaceScreen} />
      <Stack.Screen name="DairySupport"      component={DairySupportScreen} />
      <Stack.Screen name="BreedingServices"  component={BreedingServicesScreen} />

      {/* ── Organic ── */}
      <Stack.Screen name="Organic"    component={OrganicHomeScreen} />
      <Stack.Screen name="FarmBox"    component={FarmBoxScreen} />

      {/* ── Vendor ── */}
      <Stack.Screen name="VendorRegistration"  component={VendorRegistrationScreen} />
      <Stack.Screen name="VendorDashboard"     component={VendorDashboardScreen} />
      <Stack.Screen name="BulkOrder"           component={BulkOrderScreen} />
      <Stack.Screen name="RecurringSupply"     component={RecurringSupplyScreen} />

      {/* ── Matches & Notifications ── */}
      <Stack.Screen name="Matches"       component={MatchesScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />

      {/* ── Transport ── */}
      <Stack.Screen name="TransportBooking"        component={TransportBookingScreen} />
      <Stack.Screen name="TransporterRegistration" component={TransporterRegistrationScreen} />
      <Stack.Screen name="MyBookings"              component={MyBookingsScreen} />

      {/* ── Orders ── */}
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />

      {/* ── Profile ── */}
      <Stack.Screen name="EditProfile"  component={EditProfileScreen} />
      <Stack.Screen name="MyRequests"   component={MyRequestsScreen} />
      <Stack.Screen name="Earnings"     component={EarningsScreen} />

      {/* ── AI & Tools ── */}
      <Stack.Screen name="AIScanner"    component={AIDiseaseScanner} />
      <Stack.Screen name="RateReview"   component={RateReviewScreen} />
      <Stack.Screen name="Dispute"      component={DisputeScreen} />
      <Stack.Screen name="ExportDoc"    component={ExportDocScreen} />
    </Stack.Navigator>
  );
}

/* ─── App Root ──────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <AppProvider>
          <NavigationContainer>
            <StatusBar style="light" backgroundColor="#1A6B3C" />
            <RootNavigator />
          </NavigationContainer>
        </AppProvider>
      </UserProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    gap: 16,
  },
  loadingTxt: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A6B3C',
    letterSpacing: 1,
  },
});
