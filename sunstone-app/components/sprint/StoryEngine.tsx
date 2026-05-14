// components/sprint/StoryEngine.tsx
"use client";
import { useState, useCallback, useEffect } from "react";
import { StorySegmentClient } from "@/utils/sprintHub/types";
import { MAIN_STORY_SCRIPT } from "@/lib/sprint/story-templates/main-story";
import { Button } from "@/components/ui/button";
import { usePusherChannel } from "@/hooks/usePusherChannel";
import { teamChannel, PUSHER_EVENTS } from "@/lib/pusher";

interface Props {
  teamId: string;
  initialSegment?: StorySegmentClient | null;
}

type StoryAdvancedPayload = {
  teamId: string;
  fromSegmentId: string;
  choiceId: string | null;
  nextSegment: StorySegmentClient | null;
  unlockedTasks: string[];
  chapterUnlocked: number | null;
};

export function StoryEngine({ teamId, initialSegment }: Props) {
  // If we got a server-resolved segment, drive off that. Otherwise fall back
  // to the local static script (legacy behaviour).
  const [serverSegment, setServerSegment] = useState<StorySegmentClient | null>(
    initialSegment ?? null
  );
  const [index, setIndex] = useState(0);
  const script = MAIN_STORY_SCRIPT;
  const seg: StorySegmentClient | undefined =
    serverSegment ?? script[index];

  // Listen for teammate advances → re-render with the new segment instantly.
  const handleAdvanced = useCallback((data: StoryAdvancedPayload) => {
    if (!data || data.teamId !== teamId) return;
    setServerSegment(data.nextSegment);
  }, [teamId]);

  usePusherChannel<StoryAdvancedPayload>(
    teamChannel(teamId),
    PUSHER_EVENTS.STORY_ADVANCED,
    handleAdvanced
  );

  const callAdvance = useCallback(
    async (segmentId: string, choiceId?: string) => {
      try {
        const res = await fetch("/api/sprint/story/advance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teamId, segmentId, choiceId }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          nextSegment: StorySegmentClient | null;
        };
        // Optimistic update for the caller — Pusher will also echo for teammates.
        setServerSegment(data.nextSegment);
      } catch (err) {
        console.error("[story-engine] advance failed", err);
      }
    },
    [teamId]
  );

  const next = useCallback(() => {
    if (serverSegment) {
      // Server-driven flow: ask the API; it persists state and broadcasts.
      void callAdvance(serverSegment.id);
      return;
    }
    // Local fallback for the static-script path.
    const nextIdx = index + 1;
    if (nextIdx >= script.length) return;
    setIndex(nextIdx);
  }, [serverSegment, callAdvance, index, script.length]);

  const handleChoice = useCallback(
    (choiceId: string) => {
      if (serverSegment) {
        void callAdvance(serverSegment.id, choiceId);
        return;
      }
      const nextIdx = index + 1;
      if (nextIdx < script.length) setIndex(nextIdx);
    },
    [serverSegment, callAdvance, index, script.length]
  );

  if (!seg) {
    return (
      <div className="p-6 text-center">
        <h3 className="text-lg font-semibold mb-4">Story Complete!</h3>
        <p className="text-gray-600">Great job completing the story. Check your tasks for next steps.</p>
      </div>
    );
  }

  switch (seg.type) {
    case "VIDEO":
      return (
        <div className="w-full max-w-xl mx-auto">
          <video
            src={seg.mediaUrl || "/sprint/assets/intro/mentor-welcome.mp4"}
            autoPlay
            controls
            onEnded={next}
            className="w-full rounded-lg"
          />
          <div className="mt-4 text-center">
            <Button onClick={next} variant="outline">
              Skip Video
            </Button>
          </div>
        </div>
      );

    case "DIALOGUE":
      return (
        <div className="p-6 max-w-md mx-auto text-center">
          {seg.character && (
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
              {seg.character.charAt(0)}
            </div>
          )}
          {seg.character && <div className="font-bold mb-2 text-lg">{seg.character}</div>}
          <p className="mb-6 text-gray-700 leading-relaxed">{seg.text}</p>
          <Button onClick={next} className="w-full">
            Next
          </Button>
        </div>
      );

    case "CHOICE":
      return (
        <div className="p-6 max-w-md mx-auto text-center">
          <p className="mb-6 text-lg font-medium text-gray-800">{seg.text}</p>
          <div className="space-y-3">
            {seg.choices?.map((choice) => (
              <Button
                key={choice.id}
                onClick={() => handleChoice(choice.id)}
                variant="outline"
                className="w-full text-left justify-start"
              >
                {choice.text}
              </Button>
            ))}
          </div>
        </div>
      );

    case "TASK_UNLOCK":
      return (
        <div className="p-6 max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
            ✓
          </div>
          <p className="mb-6 text-lg">{seg.text || "New tasks have been unlocked!"}</p>
          <Button onClick={next} className="w-full">
            Continue
          </Button>
        </div>
      );

    case "CHAPTER_END":
      return (
        <div className="p-6 max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
            🎉
          </div>
          <h3 className="text-xl font-semibold mb-4">Chapter Complete!</h3>
          <p className="mb-6 text-gray-700 leading-relaxed">{seg.text}</p>
          <Button onClick={next} className="w-full">
            Continue to Next Chapter
          </Button>
        </div>
      );

    default:
      return (
        <div className="p-6 max-w-md mx-auto text-center">
          <Button onClick={next} className="w-full">
            Continue
          </Button>
        </div>
      );
  }
}
