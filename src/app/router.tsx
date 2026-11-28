import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useSession } from '../hooks/useSession';
import { LoadingScreen } from '../ui/components/Screen';
import { focusMain } from '../ui/focus';

const WelcomeScreen = lazy(() =>
  import('../ui/screens/WelcomeScreen').then((m) => ({ default: m.WelcomeScreen })),
);
const SignUpScreen = lazy(() =>
  import('../ui/screens/SignUpScreen').then((m) => ({ default: m.SignUpScreen })),
);
const LoginScreen = lazy(() =>
  import('../ui/screens/LoginScreen').then((m) => ({ default: m.LoginScreen })),
);
const VerifyScreen = lazy(() =>
  import('../ui/screens/VerifyScreen').then((m) => ({ default: m.VerifyScreen })),
);
const FarmerDetailsScreen = lazy(() =>
  import('../ui/screens/FarmerDetailsScreen').then((m) => ({ default: m.FarmerDetailsScreen })),
);
const FarmerDocumentsScreen = lazy(() =>
  import('../ui/screens/FarmerDocumentsScreen').then((m) => ({ default: m.FarmerDocumentsScreen })),
);
const SubmittedScreen = lazy(() =>
  import('../ui/screens/FarmerHomeScreens').then((m) => ({ default: m.SubmittedScreen })),
);
const FarmerHomeScreen = lazy(() =>
  import('../ui/screens/FarmerHomeScreens').then((m) => ({ default: m.FarmerHomeScreen })),
);
const BuyerDetailsScreen = lazy(() =>
  import('../ui/screens/BuyerScreens').then((m) => ({ default: m.BuyerDetailsScreen })),
);
const BuyerHomeScreen = lazy(() =>
  import('../ui/screens/BuyerScreens').then((m) => ({ default: m.BuyerHomeScreen })),
);
const DirectoryScreen = lazy(() =>
  import('../ui/screens/DiscoverScreens').then((m) => ({ default: m.DirectoryScreen })),
);
const ProfileScreen = lazy(() =>
  import('../ui/screens/DiscoverScreens').then((m) => ({ default: m.ProfileScreen })),
);
const ContactScreen = lazy(() =>
  import('../ui/screens/DiscoverScreens').then((m) => ({ default: m.ContactScreen })),
);
const ReviewScreen = lazy(() =>
  import('../ui/screens/ReviewScreen').then((m) => ({ default: m.ReviewScreen })),
);
const ForgotPasswordScreen = lazy(() =>
  import('../ui/screens/AccountScreens').then((m) => ({ default: m.ForgotPasswordScreen })),
);
const ResetPasswordScreen = lazy(() =>
  import('../ui/screens/AccountScreens').then((m) => ({ default: m.ResetPasswordScreen })),
);
const LegalScreen = lazy(() =>
  import('../ui/screens/AccountScreens').then((m) => ({ default: m.LegalScreen })),
);
const NotFoundScreen = lazy(() =>
  import('../ui/screens/AccountScreens').then((m) => ({ default: m.NotFoundScreen })),
);
const ResetDemoScreen = lazy(() =>
  import('../ui/screens/AccountScreens').then((m) => ({ default: m.ResetDemoScreen })),
);

function FocusOnRoute() {
  const location = useLocation();
  useEffect(() => {
    focusMain();
  }, [location.pathname]);
  return null;
}

function Gate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { ready, snapshot } = useSession();
  if (!ready) return <LoadingScreen />;
  if (!snapshot.session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <FocusOnRoute />
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/signup" element={<SignUpScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/forgot" element={<ForgotPasswordScreen />} />
        <Route path="/reset-password" element={<ResetPasswordScreen />} />
        <Route path="/verify" element={<VerifyScreen />} />
        <Route path="/terms" element={<LegalScreen kind="terms" />} />
        <Route path="/privacy" element={<LegalScreen kind="privacy" />} />
        <Route path="/farmers" element={<DirectoryScreen />} />
        <Route path="/farmers/:id" element={<ProfileScreen />} />
        <Route path="/farmers/:id/contact" element={<ContactScreen />} />
        <Route path="/review" element={<ReviewScreen />} />
        <Route path="/reset-demo" element={<ResetDemoScreen />} />
        <Route
          path="/farmer/details"
          element={
            <Gate>
              <FarmerDetailsScreen />
            </Gate>
          }
        />
        <Route
          path="/farmer/documents"
          element={
            <Gate>
              <FarmerDocumentsScreen />
            </Gate>
          }
        />
        <Route
          path="/farmer/submitted"
          element={
            <Gate>
              <SubmittedScreen />
            </Gate>
          }
        />
        <Route
          path="/farmer/home"
          element={
            <Gate>
              <FarmerHomeScreen />
            </Gate>
          }
        />
        <Route
          path="/buyer/details"
          element={
            <Gate>
              <BuyerDetailsScreen />
            </Gate>
          }
        />
        <Route
          path="/buyer/home"
          element={
            <Gate>
              <BuyerHomeScreen />
            </Gate>
          }
        />
        <Route path="*" element={<NotFoundScreen />} />
      </Routes>
    </Suspense>
  );
}
