import React from 'react';
import {ColorSchemeName, useColorScheme} from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  createBottomTabNavigator,
  BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/HomeScreen';
import DestinationPicker from '../screens/DestinationPicker';
import CommuteDetails from '../screens/CommuteDetails';
import SettingsScreen from '../screens/SettingsScreen';

export type HomeStackParamList = {
  HomeMain: undefined;
  DestinationPicker: undefined;
  CommuteDetails: undefined;
};

export type RootTabParamList = {
  Plan: undefined;
  Settings: undefined;
};

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const tabScreenOptions = ({
  route,
}: {
  route: {name: keyof RootTabParamList};
}): BottomTabNavigationOptions => ({
  headerShown: false,
  tabBarStyle: {
    backgroundColor: '#1A2138',
    borderTopColor: '#151A2C',
  },
  tabBarActiveTintColor: '#1A73E8',
  tabBarInactiveTintColor: '#6B738C',
  tabBarIcon: ({color, size}) => {
    const iconName =
      route.name === 'Plan' ? 'clock-time-four-outline' : 'cog-outline';
    return <Icon name={iconName} color={color} size={size} />;
  },
});

function getTheme(colorScheme: ColorSchemeName) {
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      background: '#0F1528',
      primary: '#1A73E8',
      card: '#1A2138',
      text: '#FFFFFF',
      border: '#1F253D',
    },
  };
}

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen
        name="DestinationPicker"
        component={DestinationPicker}
      />
      <HomeStack.Screen name="CommuteDetails" component={CommuteDetails} />
    </HomeStack.Navigator>
  );
}

export default function AppNavigator() {
  const scheme = useColorScheme();
  return (
    <NavigationContainer theme={getTheme(scheme)}>
      <Tab.Navigator screenOptions={tabScreenOptions}>
        <Tab.Screen name="Plan" component={HomeStackNavigator} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
