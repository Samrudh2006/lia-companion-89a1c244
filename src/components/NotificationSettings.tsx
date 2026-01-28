import { motion } from "framer-motion";
import { Bell, BellOff, Clock, Flame, BookOpen, Timer } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { usePushNotifications } from "@/hooks/usePushNotifications";

interface NotificationSettingsProps {
  sessionId: string;
}

export const NotificationSettings = ({ sessionId }: NotificationSettingsProps) => {
  const {
    settings,
    updateSettings,
    isSupported,
    permission,
    requestPermission,
  } = usePushNotifications(sessionId);

  const handleEnableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) {
      updateSettings({ enabled: true });
    }
  };

  if (!isSupported) {
    return (
      <div className="p-4 rounded-lg bg-secondary/50 border border-border">
        <div className="flex items-center gap-3 text-muted-foreground">
          <BellOff className="w-5 h-5" />
          <p className="text-sm">Push notifications are not supported in this browser.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/20">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-medium">Push Notifications</h3>
            <p className="text-sm text-muted-foreground">
              {permission === 'granted' 
                ? 'Notifications are enabled' 
                : 'Enable to receive study reminders'}
            </p>
          </div>
        </div>
        
        {permission === 'granted' ? (
          <Switch
            checked={settings.enabled}
            onCheckedChange={(checked) => updateSettings({ enabled: checked })}
          />
        ) : (
          <Button onClick={handleEnableNotifications} size="sm">
            Enable
          </Button>
        )}
      </div>

      {settings.enabled && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-3 pl-4 border-l-2 border-primary/30"
        >
          {/* Daily Reminder */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Daily Study Reminder</p>
                <p className="text-xs text-muted-foreground">Get reminded to study each day</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {settings.dailyReminder && (
                <Input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                  className="w-24 h-8 text-xs"
                />
              )}
              <Switch
                checked={settings.dailyReminder}
                onCheckedChange={(checked) => updateSettings({ dailyReminder: checked })}
              />
            </div>
          </div>

          {/* Streak Warning */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
            <div className="flex items-center gap-3">
              <Flame className="w-4 h-4 text-destructive" />
              <div>
                <p className="text-sm font-medium">Streak Warning</p>
                <p className="text-xs text-muted-foreground">Alert when streak is at risk</p>
              </div>
            </div>
            <Switch
              checked={settings.streakWarning}
              onCheckedChange={(checked) => updateSettings({ streakWarning: checked })}
            />
          </div>

          {/* Quiz Reminders */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium">Quiz Reminders</p>
                <p className="text-xs text-muted-foreground">Notify when quizzes are ready</p>
              </div>
            </div>
            <Switch
              checked={settings.quizReminders}
              onCheckedChange={(checked) => updateSettings({ quizReminders: checked })}
            />
          </div>

          {/* Pomodoro Alerts */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
            <div className="flex items-center gap-3">
              <Timer className="w-4 h-4 text-lia-listening" />
              <div>
                <p className="text-sm font-medium">Pomodoro Alerts</p>
                <p className="text-xs text-muted-foreground">Alert for work/break transitions</p>
              </div>
            </div>
            <Switch
              checked={settings.pomodoroAlerts}
              onCheckedChange={(checked) => updateSettings({ pomodoroAlerts: checked })}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};
