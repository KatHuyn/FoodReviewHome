import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: 'posts',
    loadComponent: () =>
      import('./features/posts/post-list/post-list.component').then(
        (m) => m.PostListComponent
      ),
  },
  {
    path: 'posts/:id',
    loadComponent: () =>
      import('./features/posts/post-detail/post-detail.component').then(
        (m) => m.PostDetailComponent
      ),
  },
  {
    path: 'create-post',
    loadComponent: () =>
      import('./features/posts/post-create/post-create.component').then(
        (m) => m.PostCreateComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'edit-post/:id',
    loadComponent: () =>
      import('./features/posts/post-edit/post-edit.component').then(
        (m) => m.PostEditComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'profile/:id',
    loadComponent: () =>
      import('./features/profile/profile.component').then(
        (m) => m.ProfileComponent
      ),
  },
  {
    path: 'blocked-users',
    loadComponent: () =>
      import('./features/profile/blocked-users/blocked-users.component').then(
        (m) => m.BlockedUsersComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'search',
    loadComponent: () =>
      import('./features/search/search.component').then(
        (m) => m.SearchComponent
      ),
  },
  {
    path: 'user-search',
    loadComponent: () =>
      import('./features/user-search/user-search.component').then(
        (m) => m.UserSearchComponent
      ),
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/categories.component').then(
        (m) => m.CategoriesComponent
      ),
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./features/favorites/favorites.component').then(
        (m) => m.FavoritesComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'messenger',
    loadComponent: () =>
      import('./features/chat/messenger/messenger.component').then(
        (m) => m.MessengerComponent
      ),
    canActivate: [authGuard],
  },
  // Admin Routes
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin-layout.component').then(
        (m) => m.AdminLayoutComponent
      ),
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/users/user-management.component').then(
            (m) => m.UserManagementComponent
          ),
      },
      {
        path: 'posts',
        loadComponent: () =>
          import('./features/admin/posts/post-management.component').then(
            (m) => m.PostManagementComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/admin/categories/category-management.component').then(
            (m) => m.CategoryManagementComponent
          ),
      },
      {
        path: 'comments',
        loadComponent: () =>
          import('./features/admin/comments/comment-management.component').then(
            (m) => m.CommentManagementComponent
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/reports/admin-reports.component').then(
            (m) => m.AdminReportsComponent
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
