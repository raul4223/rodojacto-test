import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrganizationService } from '../../core/services/organization.service';
import { CollaboratorService } from '../../core/services/collaborator.service';
import { DeviceService } from '../../core/services/device.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard-wrapper">
      <!-- Welcome Panel -->
      <div class="welcome-card glass">
        <div class="welcome-glowing-effect"></div>
        <div class="welcome-content">
          <h2>Bem-vindo, {{ currentUser()?.fullName }}!</h2>
          <p>
            Você está logado como <strong class="text-orange">{{ currentUser()?.accessLevel }}</strong> no console da 
            <strong>RodoJacto</strong>. Abaixo está a visão geral da sua organização.
          </p>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <!-- Card 1 -->
        <div class="stat-card glass glow-hover">
          <div class="stat-header">
            <span class="stat-label">Organizações Visíveis</span>
            <div class="stat-icon-wrapper org-glow">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="stat-icon">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ orgCount() }}</div>
          <div class="stat-footer">
            <a routerLink="/organizations" class="stat-link">Visualizar lista &rarr;</a>
          </div>
        </div>

        <!-- Card 2 -->
        <div class="stat-card glass glow-hover">
          <div class="stat-header">
            <span class="stat-label">Colaboradores Visíveis</span>
            <div class="stat-icon-wrapper col-glow">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="stat-icon">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ collabCount() }}</div>
          <div class="stat-footer">
            <a routerLink="/collaborators" class="stat-link">Visualizar lista &rarr;</a>
          </div>
        </div>

        <!-- Card 3 -->
        <div class="stat-card glass glow-hover">
          <div class="stat-header">
            <span class="stat-label">Dispositivos Cadastrados</span>
            <div class="stat-icon-wrapper dev-glow">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="stat-icon">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ deviceCount() }}</div>
          <div class="stat-footer">
            <a routerLink="/devices" class="stat-link">Visualizar lista &rarr;</a>
          </div>
        </div>
      </div>

      <!-- Quick Session Details -->
      <div class="session-card glass">
        <h3>Detalhes da Sessão</h3>
        <div class="session-details-grid">
          <div class="detail-item">
            <span class="detail-label">Nome</span>
            <span class="detail-value">{{ currentUser()?.fullName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">E-mail</span>
            <span class="detail-value">{{ currentUser()?.email }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Nível de Acesso</span>
            <span class="detail-value badge" [class.badge-manager]="isManager()" [class.badge-operator]="isOperator()">
              {{ currentUser()?.accessLevel }}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-wrapper {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .welcome-card {
      padding: 2.25rem;
      border-radius: 1rem;
      position: relative;
      overflow: hidden;
      background: linear-gradient(135deg, var(--color-primary) 0%, #0a522a 100%);
      border: 1px solid rgba(16, 124, 65, 0.2);
      box-shadow: 0 10px 25px rgba(16, 124, 65, 0.12);
    }

    .welcome-glowing-effect {
      position: absolute;
      width: 150px;
      height: 150px;
      background: rgba(249, 115, 22, 0.25); /* Orange brand glow inside green header */
      filter: blur(50px);
      right: 5%;
      top: -20px;
      border-radius: 50%;
    }

    .welcome-content h2 {
      font-size: 1.85rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.5rem;
    }

    .welcome-content p {
      color: rgba(255, 255, 255, 0.9);
      font-size: 0.95rem;
      line-height: 1.5;
    }

    .text-orange {
      color: #ffb07c; /* Warm bright brand orange for green background */
      font-weight: 700;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .stat-card {
      padding: 1.75rem;
      border-radius: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      box-shadow: var(--shadow-md);
      transition: all 0.3s ease;
    }

    .stat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .stat-icon-wrapper {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .org-glow {
      background-color: rgba(16, 124, 65, 0.1);
      color: var(--color-primary);
    }

    .col-glow {
      background-color: rgba(249, 115, 22, 0.1);
      color: var(--color-orange);
    }

    .dev-glow {
      background-color: rgba(16, 124, 65, 0.1);
      color: var(--color-primary);
    }

    .stat-icon {
      width: 1.25rem;
      height: 1.25rem;
    }

    .stat-value {
      font-family: var(--font-title);
      font-size: 2.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .stat-footer {
      margin-top: auto;
      border-top: 1px solid var(--border-color);
      padding-top: 0.875rem;
    }

    .stat-link {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-primary);
      text-decoration: none;
      transition: color 0.2s ease;
    }

    .stat-link:hover {
      color: var(--color-orange);
    }

    /* Session card */
    .session-card {
      padding: 1.75rem;
      border-radius: 1rem;
    }

    .session-card h3 {
      font-size: 1.125rem;
      margin-bottom: 1.25rem;
      color: var(--text-primary);
    }

    .session-details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .detail-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-value {
      font-size: 0.9rem;
      color: var(--text-primary);
      font-weight: 500;
    }

    .text-mono {
      font-family: monospace;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private orgService = inject(OrganizationService);
  private collabService = inject(CollaboratorService);
  private deviceService = inject(DeviceService);

  currentUser = this.authService.currentUser;

  orgCount = signal(0);
  collabCount = signal(0);
  deviceCount = signal(0);

  ngOnInit(): void {
    this.loadStats();
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  isOperator(): boolean {
    return this.authService.isOperator();
  }

  private loadStats(): void {
    forkJoin({
      orgs: this.orgService.listAll(),
      collabs: this.collabService.listAll(),
      devices: this.deviceService.listAll()
    }).subscribe({
      next: (res) => {
        this.orgCount.set(res.orgs.length);
        this.collabCount.set(res.collabs.length);
        this.deviceCount.set(res.devices.length);
      },
      error: () => {
        // Fallback gracefully
        this.orgCount.set(0);
        this.collabCount.set(0);
        this.deviceCount.set(0);
      }
    });
  }
}
