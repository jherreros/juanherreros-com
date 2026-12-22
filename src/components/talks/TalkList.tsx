
import { useState } from "react";
import { Talk } from "@/lib/types";
import { TalkRow } from "./TalkRow";

interface TalkListProps {
  talks: Talk[];
}

export function TalkList({ talks }: TalkListProps) {
  // Talks arrive sorted newest first, so talks[0] is the latest talk:
  // it starts expanded, and the list falls back to it on mouse/focus leave.
  const defaultActiveId = talks[0]?.id;
  const [activeId, setActiveId] = useState<string | undefined>(defaultActiveId);

  const resetToLatest = () => setActiveId(defaultActiveId);

  return (
    <div
      className="flex flex-col gap-4"
      onMouseLeave={resetToLatest}
      onBlur={(e) => {
        if (
          e.relatedTarget instanceof Node &&
          e.currentTarget.contains(e.relatedTarget)
        ) {
          return;
        }
        resetToLatest();
      }}
    >
      {talks.map((talk) => (
        <TalkRow
          key={talk.id}
          talk={talk}
          expanded={talk.id === activeId}
          onActivate={() => setActiveId(talk.id)}
        />
      ))}
    </div>
  );
}
