import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import Toast from 'react-native-toast-message';
import { AuthProvider } from "@/contexts/AuthContext";
import { ColorSchemeProvider } from '@/hooks/useColorScheme';
import { useAuth } from '@/contexts/AuthContext';
import { WebSocketNotificationListener } from '@/components/WebSocketNotificationListener';

LogBox.ignoreLogs([
  "TurboModuleRegistry.getEnforcing(...): 'RNMapsAirModule' could not be found",
]);

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        headerShown: false,
      }}
    >
      {isAuthenticated ? (
        <>
          <Stack.Screen name="(tabs)" options={{ title: '' }} />
          <Stack.Screen name="game-detail" options={{ title: '约球详情' }} />
          <Stack.Screen name="game-publish" options={{ title: '发布约球' }} />
          <Stack.Screen name="venue-detail" options={{ title: '场馆详情' }} />
          <Stack.Screen name="booking" options={{ title: '场地预约' }} />
          <Stack.Screen name="booking-order" options={{ title: '确认订单' }} />
          <Stack.Screen name="my-games" options={{ title: '我的约球' }} />
          <Stack.Screen name="bookings" options={{ title: '我的预约' }} />
          <Stack.Screen name="notifications" options={{ title: '消息通知' }} />
          <Stack.Screen name="settings" options={{ title: '设置' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="login" options={{ title: '' }} />
        </>
      )}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ColorSchemeProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <StatusBar style="auto" />
          <RootNavigator />
          <Toast />
          <WebSocketNotificationListener />
        </GestureHandlerRootView>
      </ColorSchemeProvider>
    </AuthProvider>
  );
}
