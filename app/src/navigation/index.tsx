import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Platform, ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAppSelector } from './store/hooks';
import types from './store/constants/actionTypes';

import DashboardScreen from './screens/DashboardScreen';
import MemberScreen from './screens/MemberScreen';
import LoginScreen from './screens/LoginScreen';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';

const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute' as const,
          },
          default: {},
        }),
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: '儀表板',
          tabBarButton: (props) => <HapticTab {...props} testID="tab-dashboard" />,
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tab.Screen
        name="Member"
        component={MemberScreen}
        options={{
          title: '會員',
          tabBarButton: (props) => <HapticTab {...props} testID="tab-member" />,
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" />
    </View>
  );
}

function AuthenticatedStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeTabs" component={HomeTabs} />
    </Stack.Navigator>
  );
}

function PublicStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

export function Navigation(props: any) {
  const { isAuth } = useAppSelector((state) => state.auth);
  const isLoading = useAppSelector((state) =>
    state.fetching.pendingActionTypes.includes(types.SIGN_IN),
  );

  if (isLoading) {
    return (
      <NavigationContainer {...props}>
        <LoadingScreen />
      </NavigationContainer>
    );
  }

  if (isAuth) {
    return (
      <NavigationContainer {...props}>
        <AuthenticatedStack />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer {...props}>
      <PublicStack />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

type RootStackParamList = {
  HomeTabs: undefined;
};

type PublicStackParamList = {
  Login: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList, PublicStackParamList {}
  }
}
