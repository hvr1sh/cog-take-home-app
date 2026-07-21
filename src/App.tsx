import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Workspace } from './components/Workspace';
import { ChatPanel } from './components/ChatPanel';
import { Integrations } from './integrations/components/Integrations';
import { Environments } from './environments';
import { Team } from './team';
import { AppDashboard } from './components/AppDashboard';
import { WorkspaceProvider } from './workspace/WorkspaceStore';
import { AppId, BuilderView } from './types';

type ViewType = 'dashboard' | 'builder' | 'integrations' | 'environments' | 'team';

function App() {
  const [currentApp, setCurrentApp] = useState<AppId | null>(null);
  const [currentView, setCurrentView] = useState<BuilderView>('code');
  const [currentViewType, setCurrentViewType] = useState<ViewType>('dashboard');
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isChatMinimized, setIsChatMinimized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAppSelect = (appId: AppId) => {
    setIsLoading(true);
    setCurrentViewType('builder');
    // Simulate loading
    setTimeout(() => {
      setCurrentApp(appId);
      setIsLoading(false);
    }, 800);
  };

  const handleBackToDashboard = () => {
    setCurrentViewType('dashboard');
    setCurrentApp(null);
  };

  const handlePlatformViewSelect = (viewType: ViewType) => {
    setCurrentViewType(viewType);
    setCurrentApp(null);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const renderContent = () => {
    switch (currentViewType) {
      case 'dashboard':
        return <AppDashboard onAppSelect={handleAppSelect} />;
      case 'builder':
        return (
          <Workspace
            currentApp={currentApp}
            currentView={currentView}
            isLoading={isLoading}
            onViewChange={setCurrentView}
          />
        );
      case 'integrations':
        return <Integrations />;
      case 'environments':
        return <Environments />;
      case 'team':
        return <Team />;
    }
  };

  const shouldShowChat = currentViewType === 'builder';

  return (
    /* WorkspaceProvider owns the source-of-truth VFS and pending patches. It
       wraps the whole app so the chat panel can propose changes that the
       builder's Code and Changes tabs read back. */
    <WorkspaceProvider>
    <div className="relative z-10 flex h-screen flex-col bg-background">
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentApp={currentApp}
          onAppSelect={handleAppSelect}
          onPlatformViewSelect={handlePlatformViewSelect}
          currentViewType={currentViewType}
          isLoading={isLoading}
          onBackToDashboard={handleBackToDashboard}
        />
        
        <div className="flex-1 flex flex-col">
          <Header
            currentApp={currentApp}
            currentViewType={currentViewType}
            onRefresh={handleRefresh}
            onBackToDashboard={handleBackToDashboard}
            isLoading={isLoading}
          />
          
          {renderContent()}
        </div>

        {shouldShowChat && (
          <ChatPanel
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            onToggleMinimize={() => setIsChatMinimized(!isChatMinimized)}
            isMinimized={isChatMinimized}
            currentApp={currentApp}
          />
        )}
      </div>

      {/* Floating chat button when closed */}
      {shouldShowChat && !isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center bg-accent text-accent-foreground transition-transform duration-150 ease-crisp hover:-translate-y-0.5"
          title="Open Devin Assistant"
          aria-label="Open Devin Assistant"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
            <path d="M12 6v6l4 2" />
          </svg>
        </button>
      )}
    </div>
    </WorkspaceProvider>
  );
}

export default App;
