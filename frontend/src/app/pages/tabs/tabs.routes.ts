import type { Routes } from '@angular/router';

import { adminGuard } from '../../core/auth.guard';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'shop',
        loadComponent: () => import('../shop/shop.page').then((m) => m.ShopPage),
      },
      {
        path: 'shop/:id',
        loadComponent: () => import('../product-detail/product-detail.page').then((m) => m.ProductDetailPage),
      },
      {
        path: 'cart',
        loadComponent: () => import('../cart/cart.page').then((m) => m.CartPage),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () => import('../admin/admin.page').then((m) => m.AdminPage),
      },
      {
        path: 'admin/new',
        canActivate: [adminGuard],
        loadComponent: () => import('../admin-form/admin-form.page').then((m) => m.AdminFormPage),
      },
      {
        path: 'admin/:id',
        canActivate: [adminGuard],
        loadComponent: () => import('../admin-form/admin-form.page').then((m) => m.AdminFormPage),
      },
      {
        path: 'account',
        loadComponent: () => import('../account/account.page').then((m) => m.AccountPage),
      },
      {
        path: '',
        redirectTo: '/tabs/shop',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/shop',
    pathMatch: 'full',
  },
];
