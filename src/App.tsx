import { useEffect, useState } from 'react';
import { MainMenu } from './components/MainMenu';
import { MalabarCoveWorld } from './components/MalabarCoveWorld';
import { SettingsModal } from './components/SettingsModal';
import { SavedStoryData, clearStorySave, loadStorySave } from './data/vetriNagar';
import { AppScreen, GameSettings, LaunchMode } from './types/game';
import { sound } from './utils/sound';

const SETTINGS_STORAGE_KEY = 'veiled_sky_settings_v1';

const DEFAULT_SETTINGS: GameSettings = {
  playerName: 'Arjun',
  graphicsQuality: 'MEDIUM',
  controlMode: 'NORMAL',
  audioEnabled: true,
  volume: 0.65,
};

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      playerName: typeof parsed.playerName === 'string' && parsed.playerName.trim() ? parsed.playerName : 'Arjun',
      graphicsQuality:
        parsed.graphicsQuality === 'LOW' || parsed.graphicsQuality === 'HIGH'
          ? parsed.graphicsQuality
          : 'MEDIUM',
      controlMode: parsed.controlMode === 'JOYSTICK' ? 'JOYSTICK' : 'NORMAL',
      audioEnabled: typeof parsed.audioEnabled === 'boolean' ? parsed.audioEnabled : true,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.65,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('MENU');
  const [launchMode, setLaunchMode] = useState<LaunchMode>('STORY');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savedStory, setSavedStory] = useState<SavedStoryData | null>(() => loadStorySave());

  useEffect(() => {
    sound.enabled = settings.audioEnabled;
    sound.volume = settings.volume;
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleLaunch = (mode: LaunchMode) => {
    sound.enterVehicle();
    setLaunchMode(mode);
    setScreen('WORLD');
  };

  const handleReturnToMenu = () => {
    sound.click();
    setSavedStory(loadStorySave());
    setScreen('MENU');
  };

  const handleClearSave = () => {
    clearStorySave();
    setSavedStory(null);
    sound.remove();
  };

  return (
    <>
      {screen === 'MENU' && (
        <MainMenu
          settings={settings}
          savedStory={savedStory}
          onLaunch={handleLaunch}
          onUpdateSettings={updateSettings}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'WORLD' && (
        <MalabarCoveWorld
          winnerName={settings.playerName || 'Arjun'}
          launchMode={launchMode}
          initialQuality={settings.graphicsQuality}
          onChangeQuality={(graphicsQuality) => updateSettings({ graphicsQuality })}
          audioEnabled={settings.audioEnabled}
          controlMode={settings.controlMode}
          onChangeControlMode={(controlMode) => updateSettings({ controlMode })}
          onToggleAudio={() => updateSettings({ audioEnabled: !settings.audioEnabled })}
          onReturnToLobby={handleReturnToMenu}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onLaunchWorld={() => handleLaunch('STORY')}
        onClearSave={handleClearSave}
        inWorld={screen === 'WORLD'}
        onReturnToMenu={handleReturnToMenu}
      />
    </>
  );
}
