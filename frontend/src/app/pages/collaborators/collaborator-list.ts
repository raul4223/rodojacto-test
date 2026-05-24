import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CollaboratorService } from '../../core/services/collaborator.service';
import { AuthService } from '../../core/services/auth.service';
import { Collaborator } from '../../core/models/models';

@Component({
  selector: 'app-collaborator-list',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="page-header">
        <div>
          <h1 class="page-title">Colaboradores</h1>
          <p class="page-subtitle">Visualize e gerencie os colaboradores cadastrados no sistema.</p>
        </div>
        
        @if (isManager()) {
          <button routerLink="/collaborators/new" class="btn btn-primary">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="btn-icon">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Novo Colaborador
          </button>
        }
      </div>

      @if (successMessage()) {
        <div class="alert alert-success">
          {{ successMessage() }}
        </div>
      }
      @if (errorMessage()) {
        <div class="alert alert-danger">
          {{ errorMessage() }}
        </div>
      }

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="loading-state glass">
          <span>Carregando colaboradores...</span>
        </div>
      }

      <!-- Empty State -->
      @if (!isLoading() && collaborators().length === 0) {
        <div class="empty-state glass">
          <p>Nenhum colaborador encontrado.</p>
        </div>
      }

      <!-- Data Table -->
      @if (!isLoading() && collaborators().length > 0) {
        <div class="table-wrapper glass">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome Completo</th>
                <th>E-mail</th>
                <th>Nível de Acesso</th>
                <th>Organização Vinculada</th>
                <th>Data de Cadastro</th>
                @if (isManager()) {
                  <th class="text-right">Ações</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (col of collaborators(); track col.id) {
                <tr>
                  <td>#{{ col.id }}</td>
                  <td class="font-semibold text-white">{{ col.fullName }}</td>
                  <td class="text-secondary">{{ col.email }}</td>
                  <td>
                    <span class="badge" [class.badge-manager]="col.accessLevel === 'MANAGER'" [class.badge-operator]="col.accessLevel === 'OPERATOR'">
                      {{ col.accessLevel }}
                    </span>
                  </td>
                  <td>
                    <span class="org-name-text">{{ col.corporateName || ('Org #' + col.organizationId) }}</span>
                  </td>
                  <td>{{ col.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                  @if (isManager()) {
                    <td class="text-right actions-cell">
                      <a [routerLink]="['/collaborators/edit', col.id]" class="btn btn-secondary btn-sm" title="Editar">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="action-icon">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </a>
                      <button (click)="onDelete(col)" class="btn btn-danger btn-sm" title="Excluir">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="action-icon">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-wrapper {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 0.25rem;
    }

    .page-subtitle {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .btn-icon {
      width: 1.125rem;
      height: 1.125rem;
    }

    .action-icon {
      width: 1rem;
      height: 1rem;
    }

    .btn-sm {
      padding: 0.4rem 0.6rem;
      border-radius: 0.35rem;
      font-size: 0.775rem;
    }

    .text-right {
      text-align: right;
    }

    .actions-cell {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    .font-semibold {
      font-weight: 600;
    }

    .text-white {
      color: #ffffff;
    }

    .org-name-text {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .loading-state, .empty-state {
      padding: 3rem;
      text-align: center;
      border-radius: 0.75rem;
      color: var(--text-secondary);
      font-size: 0.95rem;
    }
  `]
})
export class CollaboratorListComponent implements OnInit {
  private collaboratorService = inject(CollaboratorService);
  private authService = inject(AuthService);

  collaborators = signal<Collaborator[]>([]);
  isLoading = signal(true);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadCollaborators();
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  loadCollaborators(): void {
    this.isLoading.set(true);
    this.collaboratorService.listAll().subscribe({
      next: (data) => {
        this.collaborators.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set('Erro ao carregar colaboradores. Tente novamente mais tarde.');
      }
    });
  }

  onDelete(col: Collaborator): void {
    const confirmed = confirm(`Tem certeza que deseja excluir o colaborador "${col.fullName}"?`);
    if (confirmed) {
      this.collaboratorService.delete(col.id).subscribe({
        next: () => {
          this.successMessage.set(`Colaborador "${col.fullName}" excluído com sucesso.`);
          this.loadCollaborators();
          setTimeout(() => this.successMessage.set(''), 3000);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Erro ao tentar excluir o colaborador.');
          setTimeout(() => this.errorMessage.set(''), 4000);
        }
      });
    }
  }
}
