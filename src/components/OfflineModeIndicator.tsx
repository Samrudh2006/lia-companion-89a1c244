import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff, Cloud, CloudOff, RefreshCw } from "lucide-react";
import { useOfflineMode } from "@/hooks/useOfflineMode";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export const OfflineModeIndicator = () => {
  const {
    isOnline,
    isOfflineModeEnabled,
    pendingReviews,
    syncPendingReviews,
    enableOfflineMode,
    disableOfflineMode,
  } = useOfflineMode();

  const unsyncedCount = pendingReviews.filter(r => !r.synced).length;

  return (
    <div className="flex items-center gap-2">
      {/* Online/Offline Status */}
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
              isOnline 
                ? 'bg-green-500/20 text-green-500' 
                : 'bg-red-500/20 text-red-500'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3 h-3" />
                <span className="hidden sm:inline">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3" />
                <span className="hidden sm:inline">Offline</span>
              </>
            )}
          </motion.div>
        </TooltipTrigger>
        <TooltipContent>
          {isOnline ? 'Connected to the internet' : 'No internet connection'}
        </TooltipContent>
      </Tooltip>

      {/* Offline Mode Toggle */}
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={isOfflineModeEnabled ? disableOfflineMode : enableOfflineMode}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
              isOfflineModeEnabled
                ? 'bg-primary/20 text-primary'
                : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
            }`}
          >
            {isOfflineModeEnabled ? (
              <>
                <Cloud className="w-3 h-3" />
                <span className="hidden sm:inline">Offline Ready</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3 h-3" />
                <span className="hidden sm:inline">Enable Offline</span>
              </>
            )}
          </motion.button>
        </TooltipTrigger>
        <TooltipContent>
          {isOfflineModeEnabled 
            ? 'Flashcards cached for offline use' 
            : 'Click to enable offline study mode'}
        </TooltipContent>
      </Tooltip>

      {/* Pending Sync Indicator */}
      <AnimatePresence>
        {unsyncedCount > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                className="flex items-center gap-1.5"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={syncPendingReviews}
                  disabled={!isOnline}
                  className="h-7 px-2 text-xs bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30"
                >
                  <RefreshCw className={`w-3 h-3 mr-1 ${!isOnline ? '' : 'hover:animate-spin'}`} />
                  {unsyncedCount} to sync
                </Button>
              </motion.div>
            </TooltipTrigger>
            <TooltipContent>
              {isOnline 
                ? `Click to sync ${unsyncedCount} pending review${unsyncedCount > 1 ? 's' : ''}` 
                : 'Will sync when back online'}
            </TooltipContent>
          </Tooltip>
        )}
      </AnimatePresence>
    </div>
  );
};
