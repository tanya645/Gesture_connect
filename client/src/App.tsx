import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/pages/HomePage";
import CommunicationPage from "@/pages/CommunicationPage";
import GestureTrainingPage from "@/pages/GestureTrainingPage";
import ProfilesPage from "@/pages/ProfilesPage";
import LogsPage from "@/pages/LogsPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/communicate/:id" component={CommunicationPage} />
      <Route path="/training/:id" component={GestureTrainingPage} />
      <Route path="/profiles" component={ProfilesPage} />
      <Route path="/logs" component={LogsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
