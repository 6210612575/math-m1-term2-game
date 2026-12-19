import React, { useState } from 'react';
import type { ChapterId, PlayerProgress } from './types/game';
import { CHAPTERS, getStageById } from './data/chapters';
import { loadProgress } from './engine/storage';
import { WorldMap } from './pages/WorldMap';
import { ChapterView } from './pages/ChapterView';
import { StageRunner } from './components/game/StageRunner';

type ViewState =
  | { type: 'world' }
  | { type: 'chapter'; chapterId: ChapterId }
  | { type: 'stage'; chapterId: ChapterId; stageId: string };

export const App: React.FC = () => {
  const [view, setView] = useState<ViewState>({ type: 'world' });
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());

  if (view.type === 'stage') {
    const found = getStageById(view.stageId);
    if (found) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <StageRunner
            key={found.stage.id}
            stage={found.stage}
            chapterTitle={found.chapter.title}
            progress={progress}
            onExit={() =>
              setView({ type: 'chapter', chapterId: found.chapter.id })
            }
            onProgressUpdated={setProgress}
          />
        </div>
      );
    }
  }

  if (view.type === 'chapter') {
    const chapter = CHAPTERS.find((c) => c.id === view.chapterId);
    if (chapter) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <ChapterView
            chapter={chapter}
            progress={progress}
            onSelectStage={(stageId) =>
              setView({ type: 'stage', chapterId: chapter.id, stageId })
            }
            onProgressUpdated={setProgress}
            onBack={() => setView({ type: 'world' })}
          />
        </div>
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <WorldMap
        progress={progress}
        onSelectChapter={(chapterId) =>
          setView({ type: 'chapter', chapterId })
        }
        onProgressUpdated={setProgress}
      />
    </div>
  );
};

export default App;
