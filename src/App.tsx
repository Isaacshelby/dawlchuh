import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { GameProvider } from './lib/GameContext';
import { ThemeProvider } from './lib/ThemeContext';
import { OnlineIndexPage } from './pages/OnlineIndexPage';
import { OnlineRoomPage } from './pages/OnlineRoomPage';
import { RulesPage } from './pages/RulesPage';
import { TablePage } from './pages/TablePage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <GameProvider>
          <div className="flex min-h-[100dvh] flex-col overflow-x-hidden">
            <AppHeader />
            <Routes>
              <Route path="/" element={<TablePage />} />
              <Route path="/rules" element={<RulesPage />} />
              <Route path="/online" element={<OnlineIndexPage />} />
              <Route path="/online/:code" element={<OnlineRoomPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </GameProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
