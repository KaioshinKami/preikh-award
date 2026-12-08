import { useEffect } from 'react';
import { AdminPage } from '@/modules/admin';
import { AuthProvider } from '@/modules/auth';
import { GamePage } from '@/modules/game';
import { RootLayout } from '@/modules/layout';
import { NominationPage, parseNominationPath } from '@/modules/nominations';
import { GAME_PATH, isAdminPath, usePathname, useScrollRestoration } from '@/shared/lib/navigation';
import { SITE_TITLE } from '@/shared/lib/site-title';
import { LandingPage } from './landing-page';

// Screens: the main page, a nomination page (/nominations/<id>) and the admin page (/admin/...).
export function App() {
  const pathname = usePathname();
  const nominationId = parseNominationPath(pathname);
  const isAdmin = isAdminPath(pathname);
  const isGame = pathname === GAME_PATH;
  useScrollRestoration();

  // A nomination page names the tab after the nomination itself.
  useEffect(() => {
    if (nominationId === null && !isAdmin && !isGame) document.title = SITE_TITLE;
  }, [nominationId, isAdmin, isGame]);

  if (isAdmin) {
    return (
      <AuthProvider>
        <AdminPage />
      </AuthProvider>
    );
  }

  // One layout for both public screens, so the header and the snowfall survive navigation.
  return (
    <AuthProvider>
      <RootLayout>
        {isGame ? (
          <GamePage />
        ) : nominationId === null ? (
          <LandingPage />
        ) : (
          <NominationPage key={nominationId} nominationId={nominationId} />
        )}
      </RootLayout>
    </AuthProvider>
  );
}
