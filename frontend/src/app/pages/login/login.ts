import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-glow-bg"></div>
      
      <div class="login-card glass">
        <div class="brand-header">
          <div class="brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="logo-icon">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1>RodoJacto</h1>
          <p class="brand-desc">Portal de Gestão de Dispositivos e Colaboradores</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-danger">
            {{ errorMessage() }}
          </div>
        }

        <form (submit)="onSubmit()" #loginForm="ngForm">
          <div class="form-group">
            <label class="form-label">E-mail Corporativo</label>
            <input 
              type="email" 
              name="email" 
              [(ngModel)]="email" 
              class="form-control" 
              placeholder="exemplo@rodojacto.com" 
              required
              email
              #emailInput="ngModel"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Senha de Acesso</label>
            <input 
              type="password" 
              name="password" 
              [(ngModel)]="password" 
              class="form-control" 
              placeholder="Digite sua senha" 
              required
            />
          </div>

          <button 
            type="submit" 
            class="btn btn-primary w-full" 
            [disabled]="loginForm.invalid || isLoading()"
          >
            @if (isLoading()) {
              <span>Autenticando...</span>
            } @else {
              <span>Entrar no Painel</span>
            }
          </button>
        </form>

        <div class="login-footer">
          <span>Desafio Técnico para Vaga de Estágio</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--bg-base);
      position: relative;
      overflow: hidden;
      padding: 1.5rem;
    }

    .login-glow-bg {
      position: absolute;
      width: 450px;
      height: 450px;
      background: radial-gradient(circle, var(--color-primary-glow) 0%, rgba(0,0,0,0) 70%);
      filter: blur(50px);
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 0;
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      padding: 2.5rem;
      border-radius: 1.25rem;
      position: relative;
      z-index: 1;
      box-shadow: var(--shadow-lg), var(--shadow-glow);
      border: 1px solid rgba(255, 255, 255, 0.07);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .brand-logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 1rem;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
      color: #ffffff;
      margin-bottom: 1rem;
      box-shadow: 0 8px 16px rgba(99, 102, 241, 0.3);
    }

    .logo-icon {
      width: 1.75rem;
      height: 1.75rem;
    }

    h1 {
      font-size: 1.75rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-orange) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.35rem;
    }

    .brand-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }

    .w-full {
      width: 100%;
      margin-top: 1rem;
    }

    .login-footer {
      text-align: center;
      margin-top: 2rem;
      font-size: 0.75rem;
      color: var(--text-muted);
      border-top: 1px solid var(--border-color);
      padding-top: 1.25rem;
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit(): void {
    if (!this.email || !this.password) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 401) {
          this.errorMessage.set('E-mail ou senha inválidos.');
        } else if (err.status === 0) {
          this.errorMessage.set('Não foi possível conectar ao servidor back-end. Verifique se a API está rodando.');
        } else {
          this.errorMessage.set(err.error?.message || 'Ocorreu um erro ao tentar realizar o login.');
        }
      }
    });
  }
}
