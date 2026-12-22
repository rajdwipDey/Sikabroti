import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppProvider } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ProfileScreen from '../screens/ProfileScreen';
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
import { useI18n } from '../i18n';
import SideMenu, { HeaderActions } from './SideMenu';
import { AuthStackParamList, RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const tabIcons: Record<keyof TabParamList, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Home: ['home', 'home-outline'],
  Courses: ['school', 'school-outline'],
  Live: ['radio', 'radio-outline'],
  Recordings: ['play-circle', 'play-circle-outline'],
  Documents: ['document-text', 'document-text-outline'],
};

/** Main sections, switched from the hamburger menu (it replaces the bottom tab bar). */
function Tabs() {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <Tab.Navigator
      tabBar={(props) => <SideMenu {...props} open={menuOpen} onClose={() => setMenuOpen(false)} />}
      screenOptions={({ route }) => ({
        headerTitleStyle: { fontWeight: '800' },
        headerTitleAlign: 'left',
        headerRight: () => <HeaderActions onMenu={() => setMenuOpen(true)} />,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={tabIcons[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('appName'), tabBarLabel: t('navHome') }} />
      <Tab.Screen name="Courses" component={CoursesScreen} options={{ title: t('navCourses') }} />
      <Tab.Screen name="Live" component={LiveClassesScreen} options={{ title: t('titleLive'), tabBarLabel: t('navLive') }} />
      <Tab.Screen name="Recordings" component={RecordingsScreen} options={{ title: t('navRecordings') }} />
      <Tab.Screen name="Documents" component={DocumentsScreen} options={{ title: t('navDocuments') }} />
    </Tab.Navigator>
  );
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.bg } };

/** Login and sign-up, shown until a student is signed in. */
function AuthScreens() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
    </AuthStack.Navigator>
  );
}

function StudentScreens() {
  const { t } = useI18n();
  return (
    <Stack.Navigator screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTitleStyle: { fontWeight: '700' } }}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} options={{ title: t('titleCourse') }} />
      <Stack.Screen name="BatchDetail" component={BatchDetailScreen} options={{ title: t('titleBatch') }} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: t('titleDocument') }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: t('titleCheckout'), presentation: 'modal' }} />
      <Stack.Screen name="Player" component={PlayerScreen} options={{ title: t('titleRecording') }} />
      <Stack.Screen name="LiveRoom" component={LiveRoomScreen} options={{ title: t('titleLiveClass') }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: t('titleProfile') }} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { ready, student } = useAuth();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <NavigationContainer theme={theme}>
      {student ? (
        // Fresh data and app state per student, so each one sees only their own enrollments and progress.
        <DataProvider key={student.id}>
          <AppProvider studentId={student.id}>
            <StudentScreens />
          </AppProvider>
        </DataProvider>
      ) : (
        <AuthScreens />
      )}
    </NavigationContainer>
  );
}
