import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StageRunner } from './StageRunner';
import type { StageConfig } from '../../types/game';

const mockStage: StageConfig = {
  id: 'eq-1',
  chapterId: 'equations',
  stageNumber: 1,
  title: 'สมการเบื้องต้น',
  subtitle: 'ฝึกแก้สมการเชิงเส้นตัวแปรเดียว',
  isBoss: false,
  timeLimitSec: 90,
  briefing: {
    title: 'หลักการย้ายข้างสมการ',
    formula: 'x + a = b  =>  x = b - a',
    points: ['บวกอยู่ย้ายไปลบ', 'คูณอยู่ย้ายไปหาร'],
    example: 'x + 3 = 7 จะได้ x = 4',
  },
  questions: [
    {
      id: 'q-1',
      mechanic: 'choice',
      prompt: 'ข้อใดคือคำตอบของสมการ x + 5 = 12',
      explanation: 'นำ 5 ไปลบออกจาก 12 จะได้ x = 7',
      options: ['5', '7', '17', '6'],
      correctIndex: 1,
    },
    {
      id: 'q-2',
      mechanic: 'numeric',
      prompt: 'จงหาค่า x จากสมการ 2x = 18',
      explanation: 'นำ 2 ไปหาร 18 จะได้ x = 9',
      numericAnswer: 9,
      tolerance: 0.01,
    },
  ],
};

describe('StageRunner', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('transitions from QuickBriefing to playing when clicking "พร้อมลุย" and visibly renders the first question prompt', () => {
    render(
      <StageRunner
        stage={mockStage}
        chapterTitle="บทที่ 1: สมการเชิงเส้น"
        onExit={vi.fn()}
        onProgressUpdated={vi.fn()}
      />
    );

    expect(screen.getByText('ด่านที่ 1: สมการเบื้องต้น')).toBeTruthy();
    expect(screen.queryByText(mockStage.questions[0].prompt)).toBeNull();

    const startButton = screen.getByRole('button', { name: /พร้อมลุย/ });
    fireEvent.click(startButton);

    const promptHeading = screen.getByRole('heading', {
      level: 2,
      name: mockStage.questions[0].prompt,
    });
    expect(promptHeading).toBeTruthy();
    expect(screen.getByText('ข้อ 1 / 2')).toBeTruthy();
  });

  it('advances through questions on answer and renders StageResult upon completion', () => {
    const onProgressUpdated = vi.fn();

    render(
      <StageRunner
        stage={mockStage}
        chapterTitle="บทที่ 1: สมการเชิงเส้น"
        onExit={vi.fn()}
        onProgressUpdated={onProgressUpdated}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /พร้อมลุย/ }));

    // Question 1 (choice): select correct answer "7"
    expect(screen.getByText(mockStage.questions[0].prompt)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^ข\s*7$/ }));

    expect(screen.getByText('ถูกต้อง! ยอดเยี่ยม')).toBeTruthy();
    expect(screen.getByText(mockStage.questions[0].explanation)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1100);
    });

    // Question 2 (numeric): verify prompt and counter advanced
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: mockStage.questions[1].prompt,
      })
    ).toBeTruthy();
    expect(screen.getByText('ข้อ 2 / 2')).toBeTruthy();

    const input = screen.getByLabelText('คำตอบตัวเลข') as HTMLInputElement;
    expect(input.value).toBe('');
    fireEvent.change(input, { target: { value: '9' } });
    fireEvent.click(screen.getByRole('button', { name: /ส่งคำตอบ/ }));

    expect(screen.getByText('ถูกต้อง! ยอดเยี่ยม')).toBeTruthy();
    expect(screen.getByText(mockStage.questions[1].explanation)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1100);
    });

    // StageResult should now be displayed
    expect(screen.getByText('ผ่านด่านสำเร็จ!')).toBeTruthy();
    expect(screen.getByText('คะแนนรวมทั้งหมด')).toBeTruthy();
    expect(screen.getByLabelText('ได้รับ 3 จาก 3 ดาว')).toBeTruthy();
    expect(onProgressUpdated).toHaveBeenCalledTimes(1);
  });

  it('shows wrong-answer feedback when an incorrect choice is selected', () => {
    render(
      <StageRunner
        stage={mockStage}
        chapterTitle="บทที่ 1: สมการเชิงเส้น"
        onExit={vi.fn()}
        onProgressUpdated={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /พร้อมลุย/ }));
    fireEvent.click(screen.getByRole('button', { name: /^ก\s*5$/ }));

    expect(screen.getByText('ยังไม่ถูก ลองดูเฉลยกัน')).toBeTruthy();
    expect(screen.getByText(mockStage.questions[0].explanation)).toBeTruthy();
  });

  it('renders timeout result and retry button when the stage timer expires', () => {
    const onProgressUpdated = vi.fn();

    render(
      <StageRunner
        stage={mockStage}
        chapterTitle="บทที่ 1: สมการเชิงเส้น"
        onExit={vi.fn()}
        onProgressUpdated={onProgressUpdated}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /พร้อมลุย/ }));

    act(() => {
      vi.advanceTimersByTime(mockStage.timeLimitSec * 1000);
    });

    expect(screen.getByText('หมดเวลา!')).toBeTruthy();
    expect(screen.getByRole('button', { name: /เล่นอีกครั้ง/ })).toBeTruthy();
    expect(onProgressUpdated).toHaveBeenCalledTimes(1);
  });
});
