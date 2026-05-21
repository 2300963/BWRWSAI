import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* This is your initial Login/Signup screen */}
      <Stack.Screen name="index" />
      
      {/* These will be our future dashboard routes */}
      <Stack.Screen name="admin/dashboard" />
      <Stack.Screen name="bookkeeper/dashboard" />
      <Stack.Screen name="reader/dashboard" />
    </Stack>
  );
}