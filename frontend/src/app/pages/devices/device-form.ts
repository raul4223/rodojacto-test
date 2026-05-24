import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DeviceService } from '../../core/services/device.service';
import { OrganizationService } from '../../core/services/organization.service';
import { Organization } from '../../core/models/models';

@Component({
  selector: 'app-device-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="form-wrapper">
      <div class="form-header">
        <h1 class="page-title">{{ isEditMode() ? 'Editar Dispositivo' : 'Novo Dispositivo' }}</h1>
        <p class="page-subtitle">
          {{ isEditMode() ? 'Atualize as especificações e vínculos do dispositivo.' : 'Cadastre um novo dispositivo e vincule-o a uma organização.' }}
        </p>
      </div>

      @if (errorMessage()) {
        <div class="alert alert-danger">
          {{ errorMessage() }}
        </div>
      }

      <div class="form-card glass">
        <form (submit)="onSubmit()" #devForm="ngForm">
          <div class="form-group">
            <label class="form-label">Modelo do Dispositivo *</label>
            <input 
              type="text" 
              name="model" 
              [(ngModel)]="model" 
              class="form-control" 
              placeholder="Ex: Laptop Lenovo ThinkPad T14 Gen 4"
              required
              #modelInput="ngModel"
            />
            @if (modelInput.touched && modelInput.invalid) {
              <span class="validation-error">
                O modelo do dispositivo é obrigatório.
              </span>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Etiqueta Patrimonial (Asset Tag) *</label>
            <input 
              type="text" 
              name="assetTag" 
              [(ngModel)]="assetTag" 
              class="form-control" 
              placeholder="Ex: LENOVO-9874"
              required
              #tagInput="ngModel"
            />
            @if (tagInput.touched && tagInput.invalid) {
              <span class="validation-error">
                A etiqueta patrimonial é obrigatória.
              </span>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Organização Proprietária *</label>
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
                A organização vinculada é obrigatória.
              </span>
            }
          </div>

          <div class="form-actions">
            <a routerLink="/devices" class="btn btn-secondary">Cancelar</a>
            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="devForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <span>Salvando...</span>
              } @else {
                <span>Salvar Dispositivo</span>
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
export class DeviceFormComponent implements OnInit {
  private deviceService = inject(DeviceService);
  private orgService = inject(OrganizationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  model = '';
  assetTag = '';
  organizationId: number | '' = '';
  
  devId: number | null = null;
  organizations = signal<Organization[]>([]);
  isEditMode = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadOrganizations();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.devId = +idParam;
      this.isEditMode.set(true);
      this.loadDevice(this.devId);
    }
  }

  loadOrganizations(): void {
    this.orgService.listAll().subscribe({
      next: (data) => this.organizations.set(data),
      error: () => this.errorMessage.set('Erro ao carregar organizações para seleção.')
    });
  }

  loadDevice(id: number): void {
    this.deviceService.findById(id).subscribe({
      next: (dev) => {
        this.model = dev.model;
        this.assetTag = dev.assetTag;
        this.organizationId = dev.organizationId !== null ? dev.organizationId : '';
      },
      error: () => {
        this.errorMessage.set('Erro ao carregar as informações do dispositivo.');
      }
    });
  }

  onSubmit(): void {
    if (!this.model.trim() || !this.assetTag.trim() || !this.organizationId) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const payload = {
      model: this.model.trim(),
      assetTag: this.assetTag.trim(),
      organizationId: this.organizationId
    };

    const request$ = this.isEditMode() && this.devId !== null
      ? this.deviceService.update(this.devId, payload)
      : this.deviceService.create(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/devices']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 409) {
          this.errorMessage.set(err.error?.message || 'Esta etiqueta patrimonial (Asset Tag) já está cadastrada no sistema.');
        } else {
          this.errorMessage.set(err.error?.message || 'Ocorreu um erro ao salvar o dispositivo.');
        }
      }
    });
  }
}
