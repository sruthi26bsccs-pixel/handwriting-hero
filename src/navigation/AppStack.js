import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import PracticeSetupScreen from '../screens/PracticeSetupScreen';
import PracticeCanvasScreen from '../screens/PracticeCanvasScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import WorksheetsScreen from '../screens/WorksheetsScreen';
import ProgressScreen from '../screens/ProgressScreen';
import PracticeHistoryScreen from '../screens/PracticeHistoryScreen';
import AttemptDetailScreen from '../screens/AttemptDetailScreen';
import ParentTeacherScreen from '../screens/ParentTeacherScreen';
import theme from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.primaryDark,
        headerTitleStyle: {
          fontWeight: '700',
          color: theme.colors.text,
          fontSize: theme.fontSizes.lg,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Handwriting Hero', headerShown: false }}
      />
      <Stack.Screen
        name="PracticeSetup"
        component={PracticeSetupScreen}
        options={{ title: 'Start Practice' }}
      />
      <Stack.Screen
        name="PracticeCanvas"
        component={PracticeCanvasScreen}
        options={{ title: 'Writing Practice' }}
      />
      <Stack.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{ title: 'Your Feedback' }}
      />
      <Stack.Screen
        name="Worksheets"
        component={WorksheetsScreen}
        options={{ title: 'My Worksheets' }}
      />
      <Stack.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ title: 'My Progress' }}
      />
      <Stack.Screen
        name="PracticeHistory"
        component={PracticeHistoryScreen}
        options={{ title: 'Practice History' }}
      />
      <Stack.Screen
        name="AttemptDetail"
        component={AttemptDetailScreen}
        options={{ title: 'Practice Review' }}
      />
      <Stack.Screen
        name="ParentTeacher"
        component={ParentTeacherScreen}
        options={{ title: 'Parent / Teacher' }}
      />
    </Stack.Navigator>
  );
}
