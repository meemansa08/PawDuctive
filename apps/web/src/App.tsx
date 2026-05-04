import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./state/AuthContext";
import { SelectedPetProvider, useSelectedPet } from "./state/SelectedPetContext";
import { TasksProvider } from "./state/TasksContext";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OnboardingPage from "./pages/OnboardingPage";
import DashboardPage from "./pages/DashboardPage";
import TasksPage from "./pages/TasksPage";
import ChatPage from "./pages/ChatPage";
import GamesPage from "./pages/GamesPage";
import RoomPage from "./pages/RoomPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";
import SelectPetPage from "./pages/SelectPetPage";
import AppLayout from "./components/layout/AppLayout";

function AuthGate({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-navyText">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function ProtectedRoute({ children }: { children: React.ReactElement }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user && !user.pet?.name && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}

function RequireSelectedPet({ children }: { children: React.ReactElement }) {
  const { selectedPet } = useSelectedPet();
  if (!selectedPet) {
    return <Navigate to="/select-pet" replace />;
  }
  return children;
}

function AppShell({ children }: { children: React.ReactElement }) {
  return (
    <AuthGate>
      <ProtectedRoute>
        <RequireSelectedPet>
          <AppLayout>{children}</AppLayout>
        </RequireSelectedPet>
      </ProtectedRoute>
    </AuthGate>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SelectedPetProvider>
      <TasksProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/select-pet"
          element={
            <AuthGate>
              <SelectPetPage />
            </AuthGate>
          }
        />
        <Route
          path="/onboarding"
          element={
            <AppShell>
              <OnboardingPage />
            </AppShell>
          }
        />
        <Route
          path="/home"
          element={
            <AppShell>
              <DashboardPage />
            </AppShell>
          }
        />
        <Route path="/dashboard" element={<Navigate to="/home" replace />} />
        <Route
          path="/tasks"
          element={
            <AppShell>
              <TasksPage />
            </AppShell>
          }
        />
        <Route
          path="/chat"
          element={
            <AppShell>
              <ChatPage />
            </AppShell>
          }
        />
        <Route
          path="/games"
          element={
            <AppShell>
              <GamesPage />
            </AppShell>
          }
        />
        <Route
          path="/room"
          element={
            <AppShell>
              <RoomPage />
            </AppShell>
          }
        />
        <Route
          path="/profile"
          element={
            <AppShell>
              <ProfilePage />
            </AppShell>
          }
        />
        <Route path="/auth" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </TasksProvider>
      </SelectedPetProvider>
    </AuthProvider>
  );
}

