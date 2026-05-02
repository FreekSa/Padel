export interface Team {
  id: string;
  name: string;
}

export interface MatchScore {
  teamId: string;
  games: number;
  points: number; // 0, 15, 30, 40, or 50 (advantage)
  sets: number;
}

export interface Match {
  id: string;
  teams: Team[];
  scores: MatchScore[];
  started: Date;
  ended?: Date;
  history: ScoreHistory[];
  undoneActions: ScoreHistory[];
}

export interface ScoreHistory {
  timestamp: Date;
  teamId: string;
  action: 'point';
  previousState: MatchScore[]; // Both teams' scores before action
  newState: MatchScore[]; // Both teams' scores after action
}

export const POINT_VALUES = [0, 15, 30, 40];
