import { Component, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Team } from '../services/match.model';

@Component({
  selector: 'app-match-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 max-w-md mx-auto">
      <h2 class="text-2xl font-bold mb-6 text-center">New Match</h2>
      
      <div class="space-y-4">
        <div *ngFor="let team of teams(); let i = index">
          <label class="block text-sm font-medium mb-2">Team {{ i + 1 }} Name</label>
          <input
            type="text"
            [(ngModel)]="team.name"
            placeholder="Enter team name"
            class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg"
          />
        </div>

        <button
          (click)="addTeam()"
          class="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition"
        >
          + Add Team
        </button>

        <div class="flex gap-2 pt-4">
          <button
            (click)="removeTeam()"
            [disabled]="teams().length <= 2"
            class="flex-1 px-4 py-2 bg-red-100 text-red-600 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-200 transition"
          >
            Remove Team
          </button>
          <button
            (click)="startMatch()"
            [disabled]="teams().some(t => !t.name.trim())"
            class="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-600 transition"
          >
            Start Match
          </button>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MatchSetupComponent {
  teams = signal<{ id: string; name: string }[]>([
    { id: '1', name: '' },
    { id: '2', name: '' }
  ]);
  
  matchStarted = output<Team[]>();

  addTeam(): void {
    const newTeam = {
      id: `team_${Date.now()}`,
      name: ''
    };
    this.teams.update(t => [...t, newTeam]);
  }

  removeTeam(): void {
    if (this.teams().length > 2) {
      this.teams.update(t => t.slice(0, -1));
    }
  }

  startMatch(): void {
    const validTeams = this.teams().filter(t => t.name.trim());
    if (validTeams.length >= 2) {
      this.matchStarted.emit(validTeams as Team[]);
    }
  }
}
