import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, Moon, Sun, Globe, Bell, Palette, Zap, Shield, CloudOff, Wifi } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useOfflineStorage } from "@/hooks/useOfflineStorage";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: {
    voiceEnabled: boolean;
    autoListen: boolean;
    volume: number;
    speechRate: number;
    notifications: boolean;
    darkMode: boolean;
    language: string;
    glowEffects: boolean;
    soundEffects: boolean;
    privacyMode: boolean;
  };
  onSettingsChange: (key: string, value: any) => void;
}

export const SettingsPanel = ({ isOpen, onClose, settings, onSettingsChange }: SettingsPanelProps) => {
  const { permission, isSupported, requestPermission } = usePushNotifications();
  const { isOnline, isReady } = useOfflineStorage();

  const handleNotificationToggle = async (enabled: boolean) => {
    if (enabled && permission !== 'granted') {
      const granted = await requestPermission();
      if (!granted) {
        return;
      }
    }
    onSettingsChange("notifications", enabled);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center glow-icon">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Settings</h2>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">Customize LIA</p>
                    {isOnline ? (
                      <span className="flex items-center gap-1 text-xs text-green-500">
                        <Wifi className="w-3 h-3" /> Online
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-yellow-500">
                        <CloudOff className="w-3 h-3" /> Offline
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Settings Content */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-6">
                {/* Voice Settings */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Voice Settings</h3>
                  </div>
                  
                  <div className="space-y-4 pl-6">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="voice-enabled" className="text-sm">Enable Voice</Label>
                      <Switch
                        id="voice-enabled"
                        checked={settings.voiceEnabled}
                        onCheckedChange={(checked) => onSettingsChange("voiceEnabled", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-listen" className="text-sm">Auto-Listen</Label>
                      <Switch
                        id="auto-listen"
                        checked={settings.autoListen}
                        onCheckedChange={(checked) => onSettingsChange("autoListen", checked)}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Volume</Label>
                        <span className="text-xs text-muted-foreground">{Math.round(settings.volume * 100)}%</span>
                      </div>
                      <Slider
                        value={[settings.volume]}
                        onValueChange={([value]) => onSettingsChange("volume", value)}
                        max={1}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Speech Rate</Label>
                        <span className="text-xs text-muted-foreground">{settings.speechRate}x</span>
                      </div>
                      <Slider
                        value={[settings.speechRate]}
                        onValueChange={([value]) => onSettingsChange("speechRate", value)}
                        min={0.5}
                        max={2}
                        step={0.1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Appearance Settings */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Appearance</h3>
                  </div>
                  
                  <div className="space-y-4 pl-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="dark-mode" className="text-sm">Dark Mode</Label>
                        {settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      </div>
                      <Switch
                        id="dark-mode"
                        checked={settings.darkMode}
                        onCheckedChange={(checked) => onSettingsChange("darkMode", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="glow-effects" className="text-sm">Glow Effects</Label>
                      <Switch
                        id="glow-effects"
                        checked={settings.glowEffects}
                        onCheckedChange={(checked) => onSettingsChange("glowEffects", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="sound-effects" className="text-sm">Sound Effects</Label>
                      <Switch
                        id="sound-effects"
                        checked={settings.soundEffects}
                        onCheckedChange={(checked) => onSettingsChange("soundEffects", checked)}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Notification Settings */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Push Notifications</h3>
                  </div>
                  
                  <div className="space-y-4 pl-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="notifications" className="text-sm">Enable Notifications</Label>
                        <p className="text-xs text-muted-foreground">Study reminders & streak alerts</p>
                      </div>
                      <Switch
                        id="notifications"
                        checked={settings.notifications}
                        onCheckedChange={handleNotificationToggle}
                        disabled={!isSupported}
                      />
                    </div>
                    {!isSupported && (
                      <p className="text-xs text-yellow-500">
                        Push notifications not supported in this browser.
                      </p>
                    )}
                    {permission === 'denied' && (
                      <p className="text-xs text-destructive">
                        Notifications blocked. Enable in browser settings.
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Offline Study Mode */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <CloudOff className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Offline Study Mode</h3>
                  </div>
                  
                  <div className="space-y-3 pl-6">
                    <div className="p-3 rounded-lg bg-secondary/50 border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        {isReady ? (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-500">Active</span>
                        ) : (
                          <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-500">Loading...</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Flashcards auto-saved for offline study. Progress syncs when online.
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Language Settings */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Language</h3>
                  </div>
                  
                  <div className="space-y-4 pl-6">
                    <select
                      value={settings.language}
                      onChange={(e) => onSettingsChange("language", e.target.value)}
                      className="w-full p-2 rounded-lg bg-secondary text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="en-US">English (US)</option>
                      <option value="en-GB">English (UK)</option>
                      <option value="es-ES">Spanish</option>
                      <option value="fr-FR">French</option>
                      <option value="de-DE">German</option>
                      <option value="ja-JP">Japanese</option>
                      <option value="zh-CN">Chinese (Simplified)</option>
                    </select>
                  </div>
                </div>

                <Separator />

                {/* Privacy Settings */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary glow-icon-sm" />
                    <h3 className="text-sm font-medium">Privacy</h3>
                  </div>
                  
                  <div className="space-y-4 pl-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="privacy-mode" className="text-sm">Privacy Mode</Label>
                        <p className="text-xs text-muted-foreground">Don't save conversations</p>
                      </div>
                      <Switch
                        id="privacy-mode"
                        checked={settings.privacyMode}
                        onCheckedChange={(checked) => onSettingsChange("privacyMode", checked)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
