import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { CadastroComponent } from './pages/cadastro/cadastro.component';
import { EsqueciSenhaComponent } from './pages/esqueci-senha/esqueci-senha.component';
import { BuscaGlobalComponent } from './pages/busca-global/busca-global.component';
import { MinhaContaComponent } from './pages/minha-conta/minha-conta.component';
import { MinhaContaTecnicoComponent } from './pages/minha-conta-tecnico/minha-conta-tecnico.component';
import { MinhaContaGerenteComponent } from './pages/minha-conta-gerente/minha-conta-gerente.component';
import { AreaTecnicoComponent } from './pages/area-tecnico/area-tecnico.component';
import { AreaGerenteComponent } from './pages/area-gerente/area-gerente.component';
import { authGuard, clienteGuard, funcionarioGuard, gerenteGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'esqueci-senha', component: EsqueciSenhaComponent },
  { path: 'busca', component: BuscaGlobalComponent },
  { path: 'cadastro', component: CadastroComponent },
  { path: 'area-tecnico', component: AreaTecnicoComponent, canActivate: [funcionarioGuard] },
  { path: 'area-gerente', component: AreaGerenteComponent, canActivate: [gerenteGuard] },
  { path: 'minha-conta', component: MinhaContaComponent, canActivate: [clienteGuard] },
  { path: 'minha-conta-tecnico', component: MinhaContaTecnicoComponent, canActivate: [funcionarioGuard] },
  { path: 'minha-conta-gerente', component: MinhaContaGerenteComponent, canActivate: [gerenteGuard] },
  { path: 'funcionarios', loadComponent: () => import('./pages/listagem/listagem-funcionario.component').then(m => m.ListagemFuncionarioComponent), canActivate: [gerenteGuard] },
  { path: 'funcionarios/cadastrar', loadComponent: () => import('./pages/cadastrar/cadastrar-funcionario.component').then(m => m.CadastrarFuncionarioComponent), canActivate: [gerenteGuard] },
  { path: 'funcionarios/alterar/:id', loadComponent: () => import('./pages/alterar/alterar-funcionario.component').then(m => m.AlterarFuncionarioComponent), canActivate: [gerenteGuard] },
  { path: 'funcionarios/consultar', loadComponent: () => import('./pages/consultar/consultar-funcionario.component').then(m => m.ConsultarFuncionarioComponent), canActivate: [gerenteGuard] },
  { path: 'clientes', loadComponent: () => import('./pages/listagem/listagem-cliente.component').then(m => m.ListagemClienteComponent), canActivate: [funcionarioGuard] },
  { path: 'clientes/cadastrar', loadComponent: () => import('./pages/cadastrar/cadastrar-cliente.component').then(m => m.CadastrarClienteComponent), canActivate: [funcionarioGuard] },
  { path: 'clientes/alterar/:id', loadComponent: () => import('./pages/alterar/alterar-cliente.component').then(m => m.AlterarClienteComponent), canActivate: [funcionarioGuard] },
  { path: 'clientes/consultar', loadComponent: () => import('./pages/consultar/consultar-cliente.component').then(m => m.ConsultarClienteComponent), canActivate: [funcionarioGuard] },
  { path: '**', redirectTo: '' }
];
