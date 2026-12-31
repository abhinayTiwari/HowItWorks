export interface SimulationProps {
  step: number;
  playing: boolean;
  speed: number;
  labels: boolean;
  flows: boolean;
  reducedMotion: boolean;
  focus?: string;
  onInspect: (id: string) => void;
}

export type Depth = 'simple' | 'mechanism' | 'engineering';
export type LessonId = 'refrigerator' | 'toilet' | 'light-switch';
