import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import BatchDetailScreen from '../screens/BatchDetailScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import CourseDetailScreen from '../screens/CourseDetailScreen';
import CoursesScreen from '../screens/CoursesScreen';
import DocumentDetailScreen from '../screens/DocumentDetailScreen';
import DocumentsScreen from '../screens/DocumentsScreen';
import HomeScreen from '../screens/HomeScreen';
import LiveClassesScreen from '../screens/LiveClassesScreen';
import LiveRoomScreen from '../screens/LiveRoomScreen';
import PlayerScreen from '../screens/PlayerScreen';
import RecordingsScreen from '../screens/RecordingsScreen';
import { colors } from '../theme';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const tabIcons: Record<keyof TabParamList, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Home: ['home', 'home-outline'],
  Courses: ['school', 'school-outline'],
  Live: ['radio', 'radio-outline'],
  Recordings: ['play-circle', 'play-circle-outline'],
  Documents: ['document-text', 'document-text-outline'],
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerTitleStyle: { fontWeight: '800' },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={tabIcons[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Teaching Portal', tabBarLabel: 'Home' }} />
      <Tab.Screen name="Courses" component={CoursesScreen} options={{ title: 'Courses & Batches', tabBarLabel: 'Courses' }} />
      <Tab.Screen name="Live" component={LiveClassesScreen} options={{ title: 'Online Classes', tabBarLabel: 'Live' }} />
      <Tab.Screen name="Recordings" component={RecordingsScreen} options={{ title: 'Recordings' }} />
      <Tab.Screen name="Documents" component={DocumentsScreen} options={{ title: 'Documents Store', tabBarLabel: 'Docs' }} />
    </Tab.Navigator>
  );
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.bg } };

export default function RootNavigator() {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTitleStyle: { fontWeight: '700' } }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="CourseDetail" component={CourseDetailScreen} options={{ title: 'Course' }} />
        <Stack.Screen name="BatchDetail" component={BatchDetailScreen} options={{ title: 'Batch' }} />
        <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: 'Document' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout', presentation: 'modal' }} />
        <Stack.Screen name="Player" component={PlayerScreen} options={{ title: 'Recording' }} />
        <Stack.Screen name="LiveRoom" component={LiveRoomScreen} options={{ title: 'Live Class' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
