import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout-container">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="logo-area">
          <div class="logo-glow"></div>
          <span class="logo-title">RodoJacto</span>
          <span class="logo-subtitle">Gestão</span>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
            </svg>
            Dashboard
          </a>

          <a routerLink="/organizations" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Organizações
          </a>

          <a routerLink="/collaborators" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Colaboradores
          </a>

          <a routerLink="/devices" routerLinkActive="active" class="nav-item">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            Dispositivos
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="user-pill glass">
            <div class="user-details">
              <span class="user-name">{{ currentUser()?.fullName }}</span>
              <span class="user-role-tag badge" [class.badge-manager]="isManager()" [class.badge-operator]="isOperator()">
                {{ currentUser()?.accessLevel }}
              </span>
            </div>
            <button class="logout-btn" (click)="onLogout()" title="Sair do sistema">
              <svg class="logout-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Layout Body -->
      <div class="main-body">
        <header class="main-header glass">
          <div class="header-left">
            <span class="header-title">Console de Administração</span>
          </div>
          <div class="header-right">
            @if (currentUser()?.organizationId) {
              <div class="org-chip glass">
                <svg class="org-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span>Vinculado à Org #{{ currentUser()?.organizationId }}</span>
              </div>
            }
          </div>
        </header>
        
        <main class="page-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      width: 280px;
      background: #f1f5f9;
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      height: 100vh;
      position: sticky;
      top: 0;
    }
    
    .logo-area {
      padding: 2rem 1.5rem;
      position: relative;
      display: flex;
      flex-direction: column;
    }
    
    .logo-glow {
      position: absolute;
      width: 80px;
      height: 80px;
      background: var(--color-primary-glow);
      filter: blur(40px);
      top: -10px;
      left: 10px;
      border-radius: 50%;
      pointer-events: none;
    }
    
    .logo-title {
      font-family: var(--font-title);
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-orange) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: -0.03em;
    }
    
    .logo-subtitle {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-orange);
      text-transform: uppercase;
      letter-spacing: 0.25em;
      margin-top: 0.25rem;
    }
    
    .sidebar-nav {
      flex: 1;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      padding: 0.75rem 1rem;
      color: var(--text-secondary);
      border-radius: 0.5rem;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      border: 1px solid transparent;
      transition: all 0.2s ease;
    }
    
    .nav-item:hover {
      color: var(--text-primary);
      background: rgba(15, 23, 42, 0.04);
    }
    
    .nav-item.active {
      color: var(--color-orange);
      background: rgba(249, 115, 22, 0.08);
      border-color: rgba(249, 115, 22, 0.15);
      font-weight: 600;
    }
    
    .nav-item.active .nav-icon {
      color: var(--color-orange);
    }
    
    .nav-icon {
      width: 1.25rem;
      height: 1.25rem;
      color: var(--text-secondary);
      transition: color 0.2s ease;
    }
    
    .sidebar-footer {
      padding: 1.25rem;
      border-top: 1px solid var(--border-color);
    }
    
    .user-pill {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      border-radius: 0.75rem;
      background: #ffffff;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
    }
    
    .user-details {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow: hidden;
    }
    
    .user-name {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
    
    .user-role-tag {
      font-size: 0.65rem;
      padding: 0.1rem 0.35rem;
      align-self: flex-start;
      background: rgba(16, 124, 65, 0.1);
      color: var(--color-primary);
      border: 1px solid rgba(16, 124, 65, 0.2);
    }
    
    .logout-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0.35rem;
      border-radius: 0.35rem;
      transition: all 0.2s ease;
    }
    
    .logout-btn:hover {
      color: var(--color-danger);
      background: rgba(239, 68, 68, 0.1);
    }
    
    .logout-icon {
      width: 1.25rem;
      height: 1.25rem;
    }
    
    /* Main Content Styling */
    .main-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    
    .main-header {
      height: 70px;
      background: linear-gradient(115deg, #f97316 0%, #f97316 26%, #f1f5f9 27.5%, #f1f5f9 74%, #0a522a 75.5%, #0a522a 100%);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    
    .header-title {
      font-family: var(--font-title);
      font-weight: 700;
      font-size: 1.125rem;
      letter-spacing: -0.01em;
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    }
    
    .org-chip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.875rem;
      border-radius: 9999px;
      font-size: 0.775rem;
      font-weight: 600;
      color: #ffffff;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    
    .org-icon {
      width: 1rem;
      height: 1rem;
      color: #ffffff;
    }
    
    .page-content {
      padding: 2rem;
      flex: 1;
      overflow-y: auto;
    }
  `]
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  isManager(): boolean {
    return this.authService.isManager();
  }

  isOperator(): boolean {
    return this.authService.isOperator();
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
