import React, { useState } from "react";
import { useAuth, ClerkProvider, SignedIn, SignedOut, SignIn } from "@clerk/clerk-react";
import { Provider, useSelector } from "react-redux";
import { store } from "./redux/store";
import { dark } from "@clerk/themes";

import "@rainbow-me/rainbowkit/styles.css";
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import { WagmiProvider, createStorage, http } from "wagmi";
import { polygonAmoy } from "wagmi/chains";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { Dashboard } from "./pages/Dashboard";
import { UpdateProfilePage } from "./pages/UpdateProfile";
import { MyProfilePage } from "./pages/MyProfile";
import { ForgotPasswordPage } from "./pages/ForgotPassword";
import { FreelancerShowcase } from "./pages/FreelancerShowcase";
import { PostDetails } from "./pages/PostDetails";
import { PublicProfile } from "./pages/PublicProfile";
import { LandingPage } from "./pages/LandingPage";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Toaster } from "sonner";
import { AuthWatcher } from "./components/AuthWatcher";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { TermsPage, PrivacyPage } from "./pages/LegalPages";
import { AlertTriangle, ExternalLink, CheckSquare, Square } from "lucide-react";
import { Button } from "./components/ui";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { cn } from "./lib/utils";
import { DashboardLoading } from "./components/DashboardLoading";

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const IS_CONFIGURED = CLERK_KEY && !CLERK_KEY.includes("placeholder");

const PROJECT_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "dummy_id";

const config = getDefaultConfig({
  appName: "Freelance Escrow",
  projectId: PROJECT_ID,
  chains: [polygonAmoy],
  transports: {
    [polygonAmoy.id]: http(),
  },
  ssr: false, // Set to true if using Next.js
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function MissingConfig() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 text-foreground">
      <div className="max-w-md w-full p-8 bg-card rounded-3xl border shadow-2xl space-y-6 text-center glass relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-warning animate-pulse" />
        <div className="w-16 h-16 bg-warning/10 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-warning/20">
          <AlertTriangle className="w-8 h-8 text-warning" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Configuration Required
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            We couldn't detect your Clerk Publishable Key in the{" "}
            <code className="bg-secondary px-1.5 py-0.5 rounded text-primary">
              .env
            </code>{" "}
            file.
          </p>
        </div>

        <div className="bg-secondary/30 p-4 rounded-xl text-left text-xs font-mono space-y-2 border border-border">
          <p className="text-muted-foreground"># Create a .env file and add:</p>
          <p className="text-primary">VITE_CLERK_PUBLISHABLE_KEY=pk_test_...</p>
        </div>

        <div className="space-y-3 pt-2">
          <Button
            className="w-full gap-2"
            onClick={() =>
              window.open(
                "https://dashboard.clerk.com/last-active?path=api-keys",
                "_blank",
                )
              }
              >
            Get Keys from Clerk <ExternalLink className="w-4 h-4" />
          </Button>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Restart the dev server after adding keys
          </p>
        </div>
      </div>
    </div>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [accepted, setAccepted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <style>
          {`
              @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');

              .poppins-all * {
                  font-family: 'Poppins', sans-serif;
              }
          `}
      </style>

      <section className="flex flex-col items-center text-foreground text-sm poppins-all min-h-screen w-full relative pt-10 overflow-hidden">
          <div className="absolute inset-0 -z-10 pointer-events-none">
            <svg className="w-full h-full opacity-20 dark:opacity-100" viewBox="0 0 1440 676" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="-92" y="-948" width="1624" height="1624" rx="812" fill="url(#a)"/>
                <defs>
                    <radialGradient id="a" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="rotate(90 428 292)scale(812)">
                        <stop offset=".63" stopColor="#372AAC" stopOpacity="0"/>
                        <stop offset="1" stopColor="#372AAC"/>
                    </radialGradient>
                </defs>
            </svg>
          </div>
         

      

          <div className="flex items-center mt-32 gap-2 border border-border text-foreground rounded-full px-4 py-2 bg-secondary/30 backdrop-blur-sm">
              <div className="size-2.5 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
              <span className="font-bold tracking-tight">Hire a Worker | Get a Client</span>
          </div>
          <h1 className="text-center text-5xl leading-[68px] md:text-6xl md:leading-[70px] mt-4 font-black max-w-2xl bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Let's Grow Your <br /> Business
          </h1>
          <p className="text-center text-base max-w-lg mt-4 text-muted-foreground font-medium">
              Join the world's first decentralized escrow platform powered by AI.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center w-full z-10 px-4 mb-20">
            <div className="w-full max-w-md p-8 bg-card/60 backdrop-blur-2xl rounded-[2.5rem] border border-border shadow-2xl flex flex-col items-center">
              <h2 className="text-2xl font-black text-center mb-8">
                Portal Access
              </h2>
              
              <div className="w-full space-y-6">
                <div 
                  className={cn(
                    "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer group",
                    accepted 
                      ? "bg-primary/5 border-primary/30 shadow-lg shadow-primary/5" 
                      : "bg-secondary/20 border-border hover:bg-secondary/40"
                  )}
                  onClick={() => setAccepted(!accepted)}
                >
                  <div className={cn(
                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                    accepted ? "bg-primary border-primary" : "border-muted-foreground/30 group-hover:border-primary/50"
                  )}>
                    {accepted && <CheckSquare className="w-4 h-4 text-white" />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">Agreement Required</span>
                    <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-0.5">
                      Accept <button onClick={(e) => { e.stopPropagation(); navigate('/terms'); }} className="text-primary hover:underline">Terms</button> & <button onClick={(e) => { e.stopPropagation(); navigate('/privacy'); }} className="text-primary hover:underline">Privacy</button>
                    </span>
                  </div>
                </div>

                <div className={cn(
                  "transition-all duration-500",
                  accepted ? "opacity-100 pointer-events-auto" : "opacity-30 pointer-events-none grayscale blur-[2px]"
                )}>
                  <SignIn  appearance={{ theme: theme === 'dark' ? dark : undefined }} routing="hash" />
                </div>
              </div>

              <div className="flex items-center text-xs font-bold justify-center mt-8 text-muted-foreground">
                <span>
                  Need Help? |{" "}
                  <button
                    onClick={() => navigate("/forgot-password")}
                    className="hover:text-primary transition-colors text-primary/80"
                  >
                    Account Recovery
                  </button>
                </span>
              </div>
            </div>
          </div>
          
      </section>
    </>
  );
}

function ForgotPassword() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center ">
      <div className="w-full max-w-md p-8 bg-card rounded-2xl border glass shadow-2xl">
        <div className="w-full max-w-sm mb-8">
          <ForgotPasswordPage />
        </div>
        <div className="flex items-center text-xs font-semibold cursor-pointer justify-center mt-5 ">
          <button
            onClick={() => navigate("/")}
            className="hover:border-b border-purple-500 duration-300 transiton-all cursor-pointer text-purple-500"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}

function AppLayout() {
  const { theme } = useTheme();
  const { isLoaded } = useAuth();

  if (!isLoaded) {
    return <DashboardLoading />;
  }

  return (
    <div className={cn("min-h-screen bg-background text-foreground transition-colors duration-300", theme)}>
      <Toaster position="top-center" richColors />
      <AuthWatcher />
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <SignedOut>
                  <LandingPage />
                </SignedOut>
                <SignedIn>
                  <Dashboard />
                </SignedIn>
              </>
            }
          />
          <Route
            path="/login"
            element={
              <>
                <SignedOut>
                  <LoginPage />
                </SignedOut>
                <SignedIn>
                  <Navigate to="/" replace />
                </SignedIn>
              </>
            }
          />
          <Route
            path="/profile"
            element={
              <>
                <SignedIn>
                  <MyProfilePage />
                </SignedIn>
                <SignedOut>
                  <Navigate to="/" replace />
                </SignedOut>
              </>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <>
                <SignedIn>
                  <UpdateProfilePage />
                </SignedIn>
                <SignedOut>
                  <Navigate to="/" replace />
                </SignedOut>
              </>
            }
          />
          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />
          <Route
            path="/showcase"
            element={<FreelancerShowcase />}
          />
          <Route
            path="/showcase/:id"
            element={<PostDetails />}
          />
          <Route
            path="/profile/:userId"
            element={<PublicProfile />}
          />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  if (!IS_CONFIGURED) {
    return <MissingConfig />;
  }

  return (
    <ClerkProvider publishableKey={CLERK_KEY}>
      <Provider store={store}>
        <ThemeProvider>
          <AuthProvider>
            <WagmiProvider config={config}>
              <QueryClientProvider client={queryClient}>
                <AppWithTheme />
              </QueryClientProvider>
            </WagmiProvider>
          </AuthProvider>
        </ThemeProvider>
      </Provider>
    </ClerkProvider>
  );
}

function AppWithTheme() {
  const { theme } = useTheme();
  return (
    <RainbowKitProvider
      theme={theme === 'dark' ? darkTheme({
        accentColor: "#7c3aed",
        borderRadius: "large",
      }) : undefined}
    >
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </RainbowKitProvider>
  );
}

export default App;
