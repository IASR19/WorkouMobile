import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppShell } from "./src/components/AppShell";
import { AuthScreen } from "./src/screens/AuthScreen";
import { CandidateHomeScreen } from "./src/screens/CandidateHomeScreen";
import { ChatScreen } from "./src/screens/ChatScreen";
import { RecruiterHomeScreen } from "./src/screens/RecruiterHomeScreen";
import CompanyScreen from "./src/screens/CompanyScreen";
import { setAuthToken } from "./src/services/api";

const API_BASE_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:3001/api"
    : "http://localhost:3001/api";

export default function App() {
  const [tab, setTab] = useState<
    "candidate" | "recruiter" | "company" | "chat"
  >("candidate");
  const [user, setUser] = useState<any>(null);

  const handleAuth = (token: string, userData: any) => {
    setAuthToken(token, userData);
    setUser(userData);
    if (userData.role === "recruiter") {
      setTab("recruiter");
    } else {
      setTab("candidate");
    }
  };

  if (!user) {
    return (
      <SafeAreaProvider>
        <AuthScreen onAuth={handleAuth} apiBaseUrl={API_BASE_URL} />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AppShell activeTab={tab} onChangeTab={setTab} user={user}>
        {tab === "candidate" && <CandidateHomeScreen />}
        {tab === "recruiter" && <RecruiterHomeScreen />}
        {tab === "company" && <CompanyScreen />}
        {tab === "chat" && <ChatScreen />}
      </AppShell>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
