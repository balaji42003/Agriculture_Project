import { Stack } from "expo-router";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";

export default function Layout() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Stack>
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="auth/LoginScreen"
            options={{
              headerShown: false,
            }}
          />
        </Stack>
      </LanguageProvider>
    </AuthProvider>
  );
}
