import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import ProtectedRoute from "../src/components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Mainpage from "./components/Mainpage";
import YourPets from "./components/YourPets";
import Notifications from "./components/Notifications";
import Signup from "../src/auth/Signup";
import Login from "./auth/Login";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";
import Profile from "./components/Profile";
import Quiz from "./quiz/Quiz.jsx";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

function PawToastIcon({ color }) {
  return (
    <span
      className="flex h-10 w-10 items-center justify-center rounded-full"
      style={{ backgroundColor: color }}
    >
      <svg viewBox="0 0 100 100" className="h-5 w-5 fill-white" aria-hidden="true">
        <ellipse cx="50" cy="68" rx="26" ry="22" />
        <ellipse cx="16" cy="44" rx="11" ry="15" />
        <ellipse cx="37" cy="22" rx="11" ry="15" />
        <ellipse cx="63" cy="22" rx="11" ry="15" />
        <ellipse cx="84" cy="44" rx="11" ry="15" />
      </svg>
    </span>
  );
}

function AppToaster() {
  const { pathname } = useLocation();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 640px)").matches);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // On mobile the toast sits at the bottom, lifted above the fixed tab bar on app pages
  const hasBottomNav = ["/swipe", "/your-pets", "/notifications", "/profile"].includes(pathname);
  const bottom = isMobile ? (hasBottomNav ? 84 : 16) : 20;

  return (
    <Toaster
      position={isMobile ? "bottom-center" : "top-right"}
      closeButton
      offset={{ top: 20, right: 20, bottom, left: 16 }}
      mobileOffset={{ top: 20, right: 16, bottom, left: 16 }}
      gap={10}
      icons={{
        success: <PawToastIcon color="#0B7A58" />,
        error: <PawToastIcon color="#C0392B" />,
        warning: <PawToastIcon color="#D97706" />,
        info: <PawToastIcon color="#0B7A58" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[calc(100vw-32px)] items-center gap-3 rounded-[22px] bg-white px-4 py-3.5 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.35)] sm:w-[340px] sm:max-w-[calc(100vw-32px)] sm:rounded-[18px]",
          content: "flex min-w-0 flex-1 flex-col",
          title: "text-[15px] font-bold leading-snug text-[#111827]",
          description: "mt-0.5 text-[13px] leading-snug text-[#6B7280]",
          icon: "flex shrink-0 items-center justify-center",
          closeButton:
            "order-last ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F2F4] text-[#4B5563] transition hover:bg-[#E5E7EB]",
        },
      }}
    />
  );
}

function App() {
  return (
    <div>
      <BrowserRouter>
        <AppToaster />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route 
            path="/signup" 
            element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
            } />

            <Route 
              path="/login" 
              element={
              <PublicRoute>
                <Login />
              </PublicRoute>
             } 
            />

          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            }
          />

          <Route
            path="/reset-password"
            element={
              <PublicRoute>
                <ResetPassword />
              </PublicRoute>
            }
          />

          <Route
            path="/test"
            element={
              <ProtectedRoute>
                <Quiz/>
              </ProtectedRoute>
            }
          />

          <Route
            path="/swipe"
            element={
              <ProtectedRoute>
                <Mainpage/>
              </ProtectedRoute>
            } />

          <Route
            path="/your-pets"
            element={
              <ProtectedRoute>
                <YourPets/>
              </ProtectedRoute>
            } />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications/>
              </ProtectedRoute>
            } />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile/>
              </ProtectedRoute>
            } />

          <Route path="/history" element={<Navigate to="/your-pets" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
