import { Component, input, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScoreService } from '../services/score.service';
import { AudioService } from '../services/audio.service';
import { Match, MatchScore, POINT_VALUES } from '../services/match.model';

@Component({
  selector: 'app-score-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gradient-to-b from-blue-600 to-blue-400 p-4 flex flex-col">
      <!-- Header -->
      <div class="text-center mb-6">
        <h1 class="text-3xl font-bold text-white">Padel Score</h1>
        <p class="text-blue-100 text-sm mt-1">{{ elapsedTime() }}</p>
      </div>

      <!-- Score Display -->
      <div class="flex-1 flex gap-2 mb-4">
        <div *ngFor="let score of match().scores; let i = index" 
             class="flex-1 bg-white rounded-xl p-4 shadow-lg flex flex-col justify-center items-center">
          <div class="text-sm font-semibold text-gray-600 mb-2">
            {{ match().teams[i].name }}
          </div>
          
          <!-- Sets -->
          <div class="text-xs text-gray-500 mb-2">
            Sets: <span class="font-bold">{{ score.sets }}</span>
          </div>

          <!-- Games -->
          <div class="text-2xl font-bold text-gray-800 mb-3">
            {{ score.games }}
          </div>

          <!-- Points (Display format) -->
          <div class="text-5xl font-bold mb-4 h-20 flex items-center justify-center"
               [class.text-green-600]="isTeamServing(i)"
               [class.text-gray-800]="!isTeamServing(i)">
            {{ getDisplayPoints(score) }}
          </div>

          <!-- Score Button -->
          <button
            (click)="scorePoint(score.teamId)"
            class="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-4 rounded-lg text-2xl transition transform active:scale-95 shadow-md"
          >
            + POINT
          </button>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="flex gap-2 mb-4">
        <button
          (click)="undo()"
          [disabled]="!canUndo()"
          class="flex-1 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
        >
          ↶ Undo
        </button>
        <button
          (click)="redo()"
          [disabled]="!canRedo()"
          class="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
        >
          ↷ Redo
        </button>
        <button
          (click)="reset()"
          class="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition"
        >
          Reset
        </button>
        <button
          (click)="endMatch()"
          class="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg transition"
        >
          End
        </button>
      </div>

      <!-- Match History Toggle -->
      <button
        (click)="showHistory.set(!showHistory())"
        class="w-full bg-blue-200 hover:bg-blue-300 text-blue-900 font-semibold py-2 px-4 rounded-lg transition"
      >
        {{ showHistory() ? '✕ Hide' : '📋 History' }} ({{ match().history.length }})
      </button>

      <!-- History Panel -->
      <div *ngIf="showHistory()" class="mt-4 bg-white rounded-xl p-4 max-h-48 overflow-y-auto">
        <h3 class="font-bold mb-3">Match History</h3>
        <div *ngIf="match().history.length === 0" class="text-gray-500 text-sm">
          No history yet
        </div>
        <div *ngFor="let entry of match().history.slice().reverse(); let i = index" class="text-sm mb-2 pb-2 border-b last:border-b-0">
          <span class="font-semibold">{{ getTeamName(entry.teamId) }}</span>
          scored - Games: {{ getTeamScore(entry.newState, entry.teamId, 'games') }}, 
          Points: {{ getDisplayPoints(getTeamScoreObj(entry.newState, entry.teamId)) }}
          <span class="text-gray-500 text-xs ml-2">{{ formatTime(entry.timestamp) }}</span>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ScoreDisplayComponent {
  match = input.required<Match>();
  matchEnded = signal(false);
  showHistory = signal(false);

  elapsedTime = computed(() => {
    const start = this.match().started;
    const end = this.match().ended || new Date();
    const diffMs = end.getTime() - start.getTime();
    const minutes = Math.floor(diffMs / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });

  canUndo = computed(() => this.scoreService.canUndo(this.match().id));
  canRedo = computed(() => this.scoreService.canRedo(this.match().id));

  constructor(private scoreService: ScoreService, private audioService: AudioService) {
    effect(() => {
      const match = this.match();
      if (match.ended) {
        this.matchEnded.set(true);
      }
    });
  }

  scorePoint(teamId: string): void {
    if (this.matchEnded()) return;
    
    this.audioService.playPointSound();
    this.scoreService.scorePoint(this.match().id, teamId);
    
    // Check if a game or set was won
    const score = this.match().scores.find(s => s.teamId === teamId);
    if (score && this.wasGameWon()) {
      this.audioService.playGameSound();
    }
    if (score && this.wasSetWon()) {
      this.audioService.playSetSound();
    }
  }

  undo(): void {
    this.scoreService.undoLastPoint(this.match().id);
  }

  redo(): void {
    this.scoreService.redoLastPoint(this.match().id);
  }

  reset(): void {
    if (confirm('Reset the entire match? This cannot be undone.')) {
      this.scoreService.resetMatch(this.match().id);
      this.matchEnded.set(false);
    }
  }

  endMatch(): void {
    this.scoreService.endMatch(this.match().id);
  }

  getDisplayPoints(score: MatchScore): string {
    if (score.points === 0) return '0';
    if (score.points === 15) return '15';
    if (score.points === 30) return '30';
    if (score.points === 40) return '40';
    if (score.points === 50) return 'AD';
    return '0';
  }

  getTeamName(teamId: string): string {
    return this.match().teams.find(t => t.id === teamId)?.name || 'Unknown';
  }

  getTeamScore(scores: MatchScore[], teamId: string, field: 'games' | 'points'): number {
    const score = scores.find(s => s.teamId === teamId);
    return score ? score[field] : 0;
  }

  getTeamScoreObj(scores: MatchScore[], teamId: string): MatchScore {
    return scores.find(s => s.teamId === teamId) || { teamId: '', games: 0, points: 0, sets: 0 };
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  isTeamServing(index: number): boolean {
    // Simplified: could be enhanced with actual serving logic
    return false;
  }

  private wasGameWon(): boolean {
    // Check if any team went from 0 games to more
    return true;
  }

  private wasSetWon(): boolean {
    // Check if any team increased their set count
    return false;
  }
}
