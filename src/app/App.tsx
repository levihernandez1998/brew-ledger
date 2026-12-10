import { Loader2 } from 'lucide-react';
import { LoginPage } from '../features/auth/presentation/LoginPage';
import { useAuthSession } from '../features/auth/presentation/useAuthSession';
import { DashboardPage } from '../features/dashboard/presentation/DashboardPage';
import { appContainer } from './container';

export function App() {
  const { session, checking, error } = useAuthSession(appContainer.authRepository);

  if (checking) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400 gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
        Verifying session...
      </div>
    );
  }

  if (!session) {
    return <LoginPage authRepository={appContainer.authRepository} initialError={error} />;
  }

  return (
    <DashboardPage
      user={session.user}
      authRepository={appContainer.authRepository}
      dashboardRepository={appContainer.dashboardRepository}
      profileRepository={appContainer.profileRepository}
      permissionsRepository={appContainer.permissionsRepository}
      cameraPort={appContainer.cameraPort}
    />
  );
}

export default App;
