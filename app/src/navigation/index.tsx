import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, useTheme, type MD2Theme } from 'react-native-paper';
import { createMaterialBottomTabNavigator } from 'react-native-paper/react-navigation';
import { useAppSelector } from './store/hooks';
import types from './store/constants/actionTypes';

import DashboardScreen from './screens/DashboardScreen';
import MemberScreen from './screens/MemberScreen';
import LoginScreen from './screens/LoginScreen';

const Tab = createMaterialBottomTabNavigator();

function handleTabPress() {
  if (process.env.EXPO_OS === 'ios') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

function HomeTabs() {
  const { colors } = useTheme<MD2Theme>();

  return (
    <Tab.Navigator
      activeColor={colors.primary}
      inactiveColor={colors.placeholder}
      barStyle={{ backgroundColor: colors.surface }}
      screenListeners={{ tabPress: handleTabPress }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: '儀表板', tabBarIcon: 'home', tabBarButtonTestID: 'tab-dashboard' }}
      />
      <Tab.Screen
        name="Member"
        component={MemberScreen}
        options={{ title: '會員', tabBarIcon: 'account', tabBarButtonTestID: 'tab-member' }}
      />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator();

// 覆蓋在目前堆疊上方而非取代它，登入失敗後才能停留在原本的畫面
function LoadingOverlay() {
  const { colors } = useTheme<MD2Theme>();

  return (
    <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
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
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

export function Navigation(props: any) {
  const { isAuth } = useAppSelector((state) => state.auth);
  const isLoading = useAppSelector((state) =>
    state.fetching.pendingActionTypes.includes(types.SIGN_IN),
  );

  return (
    <NavigationContainer {...props}>
      {isAuth ? <AuthenticatedStack /> : <PublicStack />}
      {isLoading && <LoadingOverlay />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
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
