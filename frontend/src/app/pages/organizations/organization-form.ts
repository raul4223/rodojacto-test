import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrganizationService } from '../../core/services/organization.service';

@Component({
  selector: 'app-organization-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="form-wrapper">
      <div class="form-header">
        <h1 class="page-title">{{ isEditMode() ? 'Editar Organização' : 'Nova Organização' }}</h1>
        <p class="page-subtitle">
          {{ isEditMode() ? 'Atualize as informações cadastrais da organização.' : 'Cadastre uma nova organização no ecossistema.' }}
        </p>
      </div>

      @if (errorMessage()) {
        <div class="alert alert-danger">
          {{ errorMessage() }}
        </div>
      }

      <div class="form-card glass">
        <form (submit)="onSubmit()" #orgForm="ngForm">
          <div class="form-group">
            <label class="form-label">Razão Social (Nome Corporativo) *</label>
            <input 
              type="text" 
              name="corporateName" 
              [(ngModel)]="corporateName" 
              class="form-control" 
              placeholder="Ex: Rodojacto Tecnologia S.A."
              required
              #nameInput="ngModel"
            />
            @if (nameInput.touched && nameInput.invalid) {
              <span class="validation-error">
                O nome corporativo é obrigatório.
              </span>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Código de Registro (CNPJ / Código Interno) *</label>
            <input 
              type="text" 
              name="registrationCode" 
              [(ngModel)]="registrationCode" 
              class="form-control" 
              placeholder="Ex: 123456789"
              required
              #codeInput="ngModel"
            />
            @if (codeInput.touched && codeInput.invalid) {
              <span class="validation-error">
                O código de registro é obrigatório.
              </span>
            }
          </div>

          <div class="form-actions">
            <a routerLink="/organizations" class="btn btn-secondary">Cancelar</a>
            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="orgForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <span>Salvando...</span>
              } @else {
                <span>Salvar Organização</span>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-wrapper {
      max-width: 600px;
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
  `]
})
export class OrganizationFormComponent implements OnInit {
  private orgService = inject(OrganizationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  corporateName = '';
  registrationCode = '';
  orgId: number | null = null;
  
  isEditMode = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.orgId = +idParam;
      this.isEditMode.set(true);
      this.loadOrganization(this.orgId);
    }
  }

  loadOrganization(id: number): void {
    this.orgService.findById(id).subscribe({
      next: (org) => {
        this.corporateName = org.corporateName;
        this.registrationCode = org.registrationCode;
      },
      error: () => {
        this.errorMessage.set('Não foi possível carregar as informações desta organização.');
      }
    });
  }

  onSubmit(): void {
    if (!this.corporateName.trim() || !this.registrationCode.trim()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const payload = {
      corporateName: this.corporateName.trim(),
      registrationCode: this.registrationCode.trim()
    };

    const request$ = this.isEditMode() && this.orgId !== null
      ? this.orgService.update(this.orgId, payload)
      : this.orgService.create(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/organizations']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 409) {
          this.errorMessage.set(err.error?.message || 'Nome corporativo ou código de registro já existente.');
        } else {
          this.errorMessage.set(err.error?.message || 'Ocorreu um erro ao tentar salvar a organização.');
        }
      }
    });
  }
}
