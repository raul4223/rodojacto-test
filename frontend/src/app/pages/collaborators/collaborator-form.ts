import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CollaboratorService } from '../../core/services/collaborator.service';
import { OrganizationService } from '../../core/services/organization.service';
import { Organization } from '../../core/models/models';

@Component({
  selector: 'app-collaborator-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="form-wrapper">
      <div class="form-header">
        <h1 class="page-title">{{ isEditMode() ? 'Editar Colaborador' : 'Novo Colaborador' }}</h1>
        <p class="page-subtitle">
          {{ isEditMode() ? 'Atualize as informações e permissões do colaborador.' : 'Cadastre um novo colaborador associado a uma organização.' }}
        </p>
      </div>

      @if (errorMessage()) {
        <div class="alert alert-danger">
          {{ errorMessage() }}
        </div>
      }

      <div class="form-card glass">
        <form (submit)="onSubmit()" #colForm="ngForm">
          <div class="form-group">
            <label class="form-label">Nome Completo *</label>
            <input 
              type="text" 
              name="fullName" 
              [(ngModel)]="fullName" 
              class="form-control" 
              placeholder="Ex: Carlos Eduardo Pereira"
              required
              #nameInput="ngModel"
            />
            @if (nameInput.touched && nameInput.invalid) {
              <span class="validation-error">
                O nome completo é obrigatório.
              </span>
            }
          </div>

          <div class="form-group">
            <label class="form-label">E-mail Corporativo *</label>
            <input 
              type="email" 
              name="email" 
              [(ngModel)]="email" 
              class="form-control" 
              placeholder="Ex: carlos@rodojacto.com"
              required
              email
              #emailInput="ngModel"
            />
            @if (emailInput.touched && emailInput.invalid) {
              <span class="validation-error">
                Insira um e-mail válido.
              </span>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Senha * @if (isEditMode()) { <span class="text-xs text-muted">(Deixe em branco para não alterar)</span> }</label>
            <input 
              type="password" 
              name="password" 
              [(ngModel)]="password" 
              class="form-control" 
              placeholder="Digite uma senha forte"
              [required]="!isEditMode()"
              #passInput="ngModel"
            />
            @if (passInput.touched && passInput.invalid && !isEditMode()) {
              <span class="validation-error">
                A senha é obrigatória.
              </span>
            }
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Nível de Acesso *</label>
              <select name="accessLevel" [(ngModel)]="accessLevel" class="form-control form-select" required>
                <option value="OPERATOR">OPERATOR (Visualização Limitada)</option>
                <option value="MANAGER">MANAGER (Controle Total)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Organização Vinculada *</label>
              <select name="organizationId" [(ngModel)]="organizationId" class="form-control form-select" required #orgInput="ngModel">
                <option value="" disabled selected>Selecione uma organização</option>
                @for (org of organizations(); track org.id) {
                  <option [value]="org.id">
                    {{ org.corporateName }}
                  </option>
                }
              </select>
              @if (orgInput.touched && orgInput.invalid) {
                <span class="validation-error">
                  A organização é obrigatória.
                </span>
              }
            </div>
          </div>

          <div class="form-actions">
            <a routerLink="/collaborators" class="btn btn-secondary">Cancelar</a>
            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="colForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <span>Salvando...</span>
              } @else {
                <span>Salvar Colaborador</span>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-wrapper {
      max-width: 650px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-header {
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

    .form-card {
      padding: 2.25rem;
      border-radius: 1rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.5rem;
    }

    .validation-error {
      display: block;
      font-size: 0.775rem;
      color: #f87171;
      margin-top: 0.35rem;
      font-weight: 500;
    }

    .text-xs {
      font-size: 0.75rem;
    }
  `]
})
export class CollaboratorFormComponent implements OnInit {
  private collaboratorService = inject(CollaboratorService);
  private orgService = inject(OrganizationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  fullName = '';
  email = '';
  password = '';
  accessLevel = 'OPERATOR';
  organizationId: number | '' = '';
  
  colId: number | null = null;
  organizations = signal<Organization[]>([]);
  isEditMode = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadOrganizations();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.colId = +idParam;
      this.isEditMode.set(true);
      this.loadCollaborator(this.colId);
    }
  }

  loadOrganizations(): void {
    this.orgService.listAll().subscribe({
      next: (data) => this.organizations.set(data),
      error: () => this.errorMessage.set('Erro ao carregar organizações para seleção.')
    });
  }

  loadCollaborator(id: number): void {
    this.collaboratorService.findById(id).subscribe({
      next: (col) => {
        this.fullName = col.fullName;
        this.email = col.email;
        this.accessLevel = col.accessLevel;
        this.organizationId = col.organizationId !== null ? col.organizationId : '';
      },
      error: () => {
        this.errorMessage.set('Erro ao carregar as informações do colaborador.');
      }
    });
  }

  onSubmit(): void {
    if (!this.fullName.trim() || !this.email.trim() || !this.accessLevel || !this.organizationId) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const payload: any = {
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      accessLevel: this.accessLevel,
      organizationId: this.organizationId
    };

    // Só anexa senha se fornecida no edit, ou obrigatoriamente na criação
    if (this.password) {
      payload.password = this.password;
    }

    const request$ = this.isEditMode() && this.colId !== null
      ? this.collaboratorService.update(this.colId, payload)
      : this.collaboratorService.create(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/collaborators']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 409) {
          this.errorMessage.set(err.error?.message || 'Este e-mail já está cadastrado no sistema.');
        } else {
          this.errorMessage.set(err.error?.message || 'Ocorreu um erro ao salvar o colaborador.');
        }
      }
    });
  }
}
