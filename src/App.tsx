import { useEffect, useState } from "react";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { FeedbackProvider } from "./feedback/FeedbackProvider";
import { LandscapeNotice } from "./components/LandscapeNotice";
import { RuntimeDiagnostics } from "./components/RuntimeDiagnostics";
import { getGameById, type GameId } from "./data/games";
import { KingsCupPage } from "./games/kings-cup/KingsCupPage";
import { SpinWheelPage } from "./games/spin-wheel/SpinWheelPage";
import { FingerPickerPage } from "./games/finger-picker/FingerPickerPage";
import { DrinkingDicePage } from "./games/drinking-dice/DrinkingDicePage";
import { CrocDentistPage } from "./games/croc-dentist/CrocDentistPage";
import { GamePage } from "./pages/GamePage";
import { HomePage } from "./pages/HomePage";
import { MusicLibraryPage } from "./music/library/MusicLibraryPage";
import { MusicPlayerPage } from "./music/player/MusicPlayerPage";
import { MusicPlayerProvider } from "./music/player/MusicPlayerProvider";
import { gamePath, parseRoute, type AppRoute } from "./route";

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = parseRoute(window.location.pathname);
      if (route.page === "game" && nextRoute.page === "home") {
        window.history.pushState({}, "", gamePath(route.gameId));
        setShowExitConfirm(true);
      } else {
        setRoute(nextRoute);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [route]);

  const openGame = (gameId: GameId) => {
    const nextPath = gamePath(gameId);
    window.history.pushState({}, "", nextPath);
    setRoute(parseRoute(nextPath));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const confirmHome = () => {
    window.history.replaceState({}, "", "/");
    setRoute({ page: "home" });
    setShowExitConfirm(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const activeGame = route.page === "game" ? getGameById(route.gameId) : undefined;
  const onBackToHome = () => setShowExitConfirm(true);

  return (
    <FeedbackProvider>
      <MusicPlayerProvider>
        <div className="app-root">
          <RuntimeDiagnostics />
          <LandscapeNotice />
          {route.page === "music-player" ? (
            <MusicPlayerPage />
          ) : route.page === "music-library" ? (
            <MusicLibraryPage />
          ) : activeGame?.id === "kings-cup" ? (
            <KingsCupPage onBack={onBackToHome} />
          ) : activeGame?.id === "spin-wheel" ? (
            <SpinWheelPage onBack={onBackToHome} />
          ) : activeGame?.id === "finger-picker" ? (
            <FingerPickerPage onBack={onBackToHome} />
          ) : activeGame?.id === "drinking-dice" ? (
            <DrinkingDicePage onBack={onBackToHome} />
          ) : activeGame?.id === "croc-dentist" ? (
            <CrocDentistPage onBack={onBackToHome} />
          ) : activeGame ? (
            <GamePage game={activeGame} onBack={onBackToHome} />
          ) : (
            <HomePage
              onOpenGame={openGame}
              onOpenMusicPlayer={() => {
                window.history.pushState({}, "", "/music/player");
                setRoute(parseRoute("/music/player"));
              }}
            />
          )}
          {showExitConfirm && (
            <ConfirmDialog
              title="กลับหน้าแรกไหม?"
              description="ออกจากเกมนี้แล้วกลับไปเลือกเกมอื่นกัน"
              confirmLabel="กลับหน้าแรก"
              cancelLabel="อยู่ต่อ"
              onConfirm={confirmHome}
              onCancel={() => setShowExitConfirm(false)}
            />
          )}
        </div>
      </MusicPlayerProvider>
    </FeedbackProvider>
  );
}
