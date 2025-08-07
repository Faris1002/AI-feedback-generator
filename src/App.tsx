import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/components/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AnalyzeFeedback from "./pages/AnalyzeFeedback";
import SavedFeedback from "./pages/SavedFeedback";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={
              <SidebarProvider>
                <div className="min-h-screen flex w-full">
                  <AppSidebar />
                  <main className="flex-1">
                    <header className="h-12 flex items-center border-b px-4">
                      <SidebarTrigger />
                    </header>
                    <Dashboard />
                  </main>
                </div>
              </SidebarProvider>
            } />
            <Route path="/analyze" element={
              <SidebarProvider>
                <div className="min-h-screen flex w-full">
                  <AppSidebar />
                  <main className="flex-1">
                    <header className="h-12 flex items-center border-b px-4">
                      <SidebarTrigger />
                    </header>
                    <AnalyzeFeedback />
                  </main>
                </div>
              </SidebarProvider>
            } />
            <Route path="/saved" element={
              <SidebarProvider>
                <div className="min-h-screen flex w-full">
                  <AppSidebar />
                  <main className="flex-1">
                    <header className="h-12 flex items-center border-b px-4">
                      <SidebarTrigger />
                    </header>
                    <SavedFeedback />
                  </main>
                </div>
              </SidebarProvider>
            } />
            <Route path="/profile" element={
              <SidebarProvider>
                <div className="min-h-screen flex w-full">
                  <AppSidebar />
                  <main className="flex-1">
                    <header className="h-12 flex items-center border-b px-4">
                      <SidebarTrigger />
                    </header>
                    <Profile />
                  </main>
                </div>
              </SidebarProvider>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
