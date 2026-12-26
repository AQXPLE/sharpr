"use client";

import React from "react";
import { CoreGameId } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GameDoodleIconProps {
  gameId: CoreGameId;
  className?: string;
}

/**
 * Chunky 3D embossed dark capsule/squircle icons (inspired by dark style board Image 2)
 * with soft top-left corner specular highlight, Mellow White (#F2EFE9) organic shapes,
 * and Signal Red (#FF3B30) focus accents.
 */
export function GameDoodleIcon({ gameId, className }: GameDoodleIconProps) {
  return (
    <span
      className={cn(
        "chunky-icon inline-flex shrink-0 select-none items-center justify-center rounded-[28%] border border-mellow/12 p-1.5",
        className
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className="h-full w-full">
        {gameId === "reaction-time" && (
          <>
            <path
              d="M15.4 3.5L7.6 14.8C7.2 15.4 7.6 16.2 8.4 16.2H13.4L12 24.4C11.9 25 12.6 25.3 13 24.8L20.8 13.4C21.2 12.8 20.8 12 20 12H15L16.4 3.9C16.5 3.3 15.8 3 15.4 3.5Z"
              fill="#F2EFE9"
            />
            <circle cx="20.5" cy="7.5" r="2.6" fill="#FF3B30" />
          </>
        )}

        {gameId === "number-memory" && (
          <>
            <rect x="4" y="6" width="6.5" height="16" rx="3.2" fill="#F2EFE9" />
            <rect x="11.5" y="4" width="6.5" height="20" rx="3.2" fill="#FF3B30" />
            <rect x="19" y="8" width="5.5" height="12" rx="2.75" fill="#F2EFE9" fillOpacity="0.65" />
          </>
        )}

        {gameId === "visual-memory" && (
          <>
            <rect x="4" y="4" width="5.8" height="5.8" rx="2.2" fill="#FF3B30" />
            <rect x="11.1" y="4" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" fillOpacity="0.3" />
            <rect x="18.2" y="4" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" />
            <rect x="4" y="11.1" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" fillOpacity="0.3" />
            <rect x="11.1" y="11.1" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" />
            <rect x="18.2" y="11.1" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" fillOpacity="0.3" />
            <rect x="4" y="18.2" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" />
            <rect x="11.1" y="18.2" width="5.8" height="5.8" rx="2.2" fill="#F2EFE9" fillOpacity="0.3" />
            <rect x="18.2" y="18.2" width="5.8" height="5.8" rx="2.2" fill="#FF3B30" />
          </>
        )}

        {gameId === "typing-speed" && (
          <>
            <rect x="4" y="6.5" width="20" height="15" rx="4.5" fill="#F2EFE9" />
            <rect x="9.5" y="15.5" width="9" height="2.6" rx="1.3" fill="#FF3B30" />
          </>
        )}

        {gameId === "color-clash" && (
          <>
            <circle cx="11.2" cy="14" r="6.8" fill="#F2EFE9" />
            <circle cx="17.2" cy="14" r="6.8" fill="#FF3B30" fillOpacity="0.88" />
          </>
        )}

        {gameId === "speed-math" && (
          <>
            <rect x="8.2" y="6" width="3.6" height="16" rx="1.8" fill="#F2EFE9" />
            <rect x="3.5" y="12.2" width="13" height="3.6" rx="1.8" fill="#F2EFE9" />
            <rect x="18" y="10.2" width="7" height="3" rx="1.5" fill="#FF3B30" />
            <rect x="18" y="15.2" width="7" height="3" rx="1.5" fill="#FF3B30" />
          </>
        )}
      </svg>
    </span>
  );
}
