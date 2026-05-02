import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Match } from '../services/match.model';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-100 p-4">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-3xl font-bold mb-6 text-center">Matches</h1>

        <button
          (click)="newMatch.emit()"
          class="w-full mb-6 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg text-lg transition"
        >
          + New Match
        </button>

        <div *ngIf="matches().length === 0" class="text-center text-gray-500 py-12">
          <p class="text-lg">No matches yet. Create one to get started!</p>
        </div>

        <div class="space-y-4">
          <div *ngFor="let match of matches()" 
               class="bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-lg transition">
            <div (click)="selectMatch.emit(match)" class="block">
              <!-- Teams and Score -->
              <div class="flex items-center justify-between gap-4 mb-3">
                <div class="flex-1">
                  <div *ngFor="let score of match.scores; let i = index" class="flex justify-between mb-1">
                    <span class="font-semibold">{{ match.teams[i].name }}</span>
                    <span class="text-lg font-bold">
                      {{ score.sets }}-{{ score.games }} ({{ getDisplayPoints(score) }})
                    </span>
                  </div>
                </div>
              </div>

              <!-- Status -->
              <div class="text-sm text-gray-600">
                <span *ngIf="!match.ended" class="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                  In Progress
                </span>
                <span *ngIf="match.ended" class="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full">
                  Finished
                </span>
                <span class="ml-2 text-gray-500">
                  {{ formatDate(match.started) }}
                </span>
              </div>
            </div>

            <!-- Delete Button -->
            <button
              (click)="deleteMatch.emit(match.id); $event.stopPropagation()"
              class="mt-3 w-full px-3 py-1 text-red-600 hover:bg-red-50 rounded transition text-sm font-medium"
            >
              Delete Match
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MatchListComponent {
  matches = input.required<Match[]>();
  newMatch = output<void>();
  selectMatch = output<Match>();
  deleteMatch = output<string>();

  getDisplayPoints(score: any): string {
    if (score.points === 0) return '0';
    if (score.points === 15) return '15';
    if (score.points === 30) return '30';
    if (score.points === 40) return '40';
    if (score.points === 50) return 'AD';
    return '0';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
