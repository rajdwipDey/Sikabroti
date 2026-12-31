import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, NavigationState } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppProvider } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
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
import { AppHeader } from './Header';
import TabBar from './TabBar';
import { AuthStackParamList, RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/** Main sections, switched from the floating bottom bar (Live classes in the middle). */
function Tabs() {
  const { t } = useI18n();
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={({ route }) => ({
        header: ({ options }) => <AppHeader title={String(options.title ?? route.name)} home={route.name === 'Home'} />,
        sceneStyle: { backgroundColor: colors.bg },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('appName') }} />
      <Tab.Screen name="Courses" component={CoursesScreen} options={{ title: t('navCourses') }} />
      <Tab.Screen name="Live" component={LiveClassesScreen} options={{ title: t('titleLive') }} />
      <Tab.Screen name="Recordings" component={RecordingsScreen} options={{ title: t('navRecordings') }} />
      <Tab.Screen name="Documents" component={DocumentsScreen} options={{ title: t('navDocuments') }} />
    </Tab.Navigator>
  );
}

/** React Navigation's colours, from the active theme. */
const navTheme = (dark: boolean) => {
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.bg, card: colors.bg, text: colors.text, border: colors.border, notification: colors.danger },
  };
};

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
    <Stack.Navigator
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        headerTitleStyle: { fontWeight: '700', color: colors.text },
        headerTintColor: colors.text,
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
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

/**
 * A theme switch redraws the screens from scratch (new colours everywhere). The last navigation
 * state is kept here so the student stays on the same screen when that happens.
 */
const savedNav: { who: string; state: NavigationState | undefined } = { who: '', state: undefined };

export default function RootNavigator() {
  const { ready, student } = useAuth();
  const { mode } = useTheme();
  const who = student?.id ?? 'signed-out';
  if (savedNav.who !== who) Object.assign(savedNav, { who, state: undefined });

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  const navigation = (children: React.ReactNode) => (
    <NavigationContainer
      key={`${who}-${mode}`}
      theme={navTheme(mode === 'dark')}
      initialState={savedNav.state}
      onStateChange={(state) => (savedNav.state = state)}
    >
      {children}
    </NavigationContainer>
  );
  if (!student) return navigation(<AuthScreens />);
  return (
    // Fresh data and app state per student, so each one sees only their own enrollments and progress.
    // They sit outside the navigation, so a theme switch doesn't reload them.
    <DataProvider key={student.id}>
      <AppProvider studentId={student.id}>{navigation(<StudentScreens />)}</AppProvider>
    </DataProvider>
  );
}
