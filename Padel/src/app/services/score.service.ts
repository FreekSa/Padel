import { Injectable, signal } from '@angular/core';
import { Match, MatchScore, Team, ScoreHistory, POINT_VALUES } from './match.model';

@Injectable({
  providedIn: 'root'
})
export class ScoreService {
  private matches = signal<Match[]>([]);

  createMatch(teams: Team[]): Match {
    const matchId = this.generateId();
    const scores: MatchScore[] = teams.map(team => ({
      teamId: team.id,
      games: 0,
      points: 0,
      sets: 0
    }));

    const match: Match = {
      id: matchId,
      teams,
      scores,
      started: new Date(),
      history: [],
      undoneActions: []
    };

    this.matches.update(m => [...m, match]);
    return match;
  }

  getMatches() {
    return this.matches.asReadonly();
  }

  getMatch(matchId: string): Match | undefined {
    return this.matches().find(m => m.id === matchId);
  }

  scorePoint(matchId: string, teamId: string): void {
    const match = this.getMatch(matchId);
    if (!match) return;

    const teamIndex = match.scores.findIndex(s => s.teamId === teamId);
    if (teamIndex === -1) return;

    // Save previous state (all scores)
    const previousState = match.scores.map(s => ({ ...s }));

    // Get current scores (make copies)
    const currentScore = { ...match.scores[teamIndex] };
    const otherTeamIndex = 1 - teamIndex;
    const otherScore = { ...match.scores[otherTeamIndex] };

    const newScore = { ...currentScore };
    const newOtherScore = { ...otherScore };

    // Extract point values
    const currentPts = currentScore.points;
    const otherPts = otherScore.points;

    // SCORING LOGIC
    if (currentPts === 50) {
      // Current team has ADVANTAGE -> wins game
      newScore.games++;
      newScore.points = 0;
      newOtherScore.points = 0;
    } else if (otherPts === 50) {
      // Other team has ADVANTAGE and current scores -> back to DEUCE (40-40)
      newScore.points = 40;
      newOtherScore.points = 40;
    } else if (currentPts === 40 && otherPts === 40) {
      // Both at DEUCE -> current team gets ADVANTAGE
      newScore.points = 50;
    } else if (currentPts === 40 && otherPts < 40) {
      // Current at 40, other < 40 -> current wins game
      newScore.games++;
      newScore.points = 0;
      newOtherScore.points = 0;
    } else if (otherPts === 40 && currentPts < 40) {
      // Other at 40, current < 40 -> go to DEUCE
      newScore.points = 40;
    } else {
      // Normal point progression: 0 -> 15 -> 30 -> 40
      const idx = POINT_VALUES.indexOf(currentPts);
      if (idx >= 0 && idx < POINT_VALUES.length - 1) {
        newScore.points = POINT_VALUES[idx + 1];
      }
    }

    // Check if set is won (first to 6 games with 2-game lead)
    if (newScore.games >= 6 && newScore.games - newOtherScore.games >= 2) {
      newScore.sets++;
      newScore.games = 0;
      newScore.points = 0;
      newOtherScore.games = 0;
      newOtherScore.points = 0;
    }

    // Save new state
    const newState = [newScore, newOtherScore];

    // Record in history
    match.history.push({
      timestamp: new Date(),
      teamId,
      action: 'point',
      previousState,
      newState
    });

    // Clear undo stack when new action is taken
    match.undoneActions = [];

    // Update scores
    match.scores[teamIndex] = newScore;
    match.scores[otherTeamIndex] = newOtherScore;
    this.matches.update(m => m);
  }

  canUndo(matchId: string): boolean {
    const match = this.getMatch(matchId);
    return match ? match.history.length > 0 : false;
  }

  canRedo(matchId: string): boolean {
    const match = this.getMatch(matchId);
    return match ? match.undoneActions.length > 0 : false;
  }

  undoLastPoint(matchId: string): boolean {
    const match = this.getMatch(matchId);
    if (!match || match.history.length === 0) return false;

    const lastEntry = match.history.pop()!;

    // Restore previous state to all teams
    match.scores = lastEntry.previousState.map(s => ({ ...s }));

    // Move to undone actions for redo
    match.undoneActions.push(lastEntry);

    this.matches.update(m => m);
    return true;
  }

  redoLastPoint(matchId: string): boolean {
    const match = this.getMatch(matchId);
    if (!match || match.undoneActions.length === 0) return false;

    const lastUndone = match.undoneActions.pop()!;

    // Restore new state
    match.scores = lastUndone.newState.map(s => ({ ...s }));

    // Put back in history
    match.history.push(lastUndone);

    this.matches.update(m => m);
    return true;
  }

  resetMatch(matchId: string): void {
    const match = this.getMatch(matchId);
    if (!match) return;

    match.scores.forEach(score => {
      score.games = 0;
      score.points = 0;
      score.sets = 0;
    });
    match.history = [];
    match.undoneActions = [];
    this.matches.update(m => m);
  }

  endMatch(matchId: string): void {
    const match = this.getMatch(matchId);
    if (match) {
      match.ended = new Date();
      this.matches.update(m => m);
    }
  }

  deleteMatch(matchId: string): void {
    this.matches.update(m => m.filter(match => match.id !== matchId));
  }

  private generateId(): string {
    return `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
