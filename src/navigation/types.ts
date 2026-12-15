
import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<TabParamList> | undefined;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};
