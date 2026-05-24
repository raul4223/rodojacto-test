import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrganizationService } from '../../core/services/organization.service';
import { AuthService } from '../../core/services/auth.service';
import { Organization } from '../../core/models/models';

@Component({
  selector: 'app-organization-list',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="page-header">
        <div>
          <h1 class="page-title">Organizações</h1>
          <p class="page-subtitle">Visualize e gerencie as organizações cadastradas no ecossistema.</p>
        </div>
        
        @if (isManager()) {
          <button routerLink="/organizations/new" class="btn btn-primary">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="btn-icon">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Nova Organização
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
          <span>Carregando registros...</span>
        </div>
      }

      <!-- Empty State -->
      @if (!isLoading() && organizations().length === 0) {
        <div class="empty-state glass">
          <p>Nenhuma organização encontrada.</p>
        </div>
      }

      <!-- Data Table -->
      @if (!isLoading() && organizations().length > 0) {
        <div class="table-wrapper glass">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Razão Social (Nome Corporativo)</th>
                <th>Código de Registro</th>
                <th>Data de Cadastro</th>
                @if (isManager()) {
                  <th class="text-right">Ações</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (org of organizations(); track org.id) {
                <tr>
                  <td>#{{ org.id }}</td>
                  <td class="font-semibold text-white">{{ org.corporateName }}</td>
                  <td class="text-mono">{{ org.registrationCode }}</td>
                  <td>{{ org.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                  @if (isManager()) {
                    <td class="text-right actions-cell">
                      <a [routerLink]="['/organizations/edit', org.id]" class="btn btn-secondary btn-sm" title="Editar">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="action-icon">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </a>
                      <button (click)="onDelete(org)" class="btn btn-danger btn-sm" title="Excluir">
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

    .text-mono {
      font-family: monospace;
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
export class OrganizationListComponent implements OnInit {
  private orgService = inject(OrganizationService);
  private authService = inject(AuthService);

  organizations = signal<Organization[]>([]);
  isLoading = signal(true);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadOrganizations();
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  loadOrganizations(): void {
    this.isLoading.set(true);
    this.orgService.listAll().subscribe({
      next: (data) => {
        this.organizations.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set('Erro ao carregar organizações. Tente novamente mais tarde.');
      }
    });
  }

  onDelete(org: Organization): void {
    const confirmed = confirm(`Tem certeza que deseja excluir a organização "${org.corporateName}"? Essa ação excluirá permanentemente todos os colaboradores e dispositivos associados.`);
    if (confirmed) {
      this.orgService.delete(org.id).subscribe({
        next: () => {
          this.successMessage.set(`Organização "${org.corporateName}" excluída com sucesso.`);
          this.loadOrganizations();
          setTimeout(() => this.successMessage.set(''), 3000);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Erro ao tentar excluir a organização.');
          setTimeout(() => this.errorMessage.set(''), 4000);
        }
      });
    }
  }
}
