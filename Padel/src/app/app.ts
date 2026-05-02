import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScoreService } from './services/score.service';
import { Match, Team } from './services/match.model';
import { MatchSetupComponent } from './components/match-setup.component';
import { ScoreDisplayComponent } from './components/score-display.component';
import { MatchListComponent } from './components/match-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatchSetupComponent, ScoreDisplayComponent, MatchListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Padel Score');
  private view = signal<'list' | 'setup' | 'score'>('list');
  private selectedMatchId = signal<string | null>(null);

  constructor(private scoreService: ScoreService) {}

  get matches() {
    return this.scoreService.getMatches();
  }

  selectedMatch = computed(() => {
    const matchId = this.selectedMatchId();
    if (matchId) {
      return this.scoreService.getMatch(matchId);
    }
    return undefined;
  });

  isListView = computed(() => this.view() === 'list');
  isSetupView = computed(() => this.view() === 'setup');
  isScoreView = computed(() => this.view() === 'score');

  onNewMatch(): void {
    this.view.set('setup');
  }

  onMatchStarted(teams: Team[]): void {
    const match = this.scoreService.createMatch(teams);
    this.selectedMatchId.set(match.id);
    this.view.set('score');
  }

  onSelectMatch(match: Match): void {
    this.selectedMatchId.set(match.id);
    this.view.set('score');
  }

  onDeleteMatch(matchId: string): void {
    if (confirm('Delete this match?')) {
      this.scoreService.deleteMatch(matchId);
      if (this.selectedMatchId() === matchId) {
        this.selectedMatchId.set(null);
        this.view.set('list');
      }
    }
  }

  onBackToList(): void {
    this.view.set('list');
    this.selectedMatchId.set(null);
  }
}
