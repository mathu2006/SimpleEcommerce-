import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Products } from './pages/products/products';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { Orders } from './pages/orders/orders';
import { Categories } from './pages/categories/categories';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminOrders } from './pages/admin-orders/admin-orders';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'admin',
    component: AdminDashboard,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/orders',
    component: AdminOrders,
    canActivate: [adminGuard]
  },
  { path: 'products', component: Products },
  { path: 'categories', component: Categories },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout },
  { path: 'orders', component: Orders },
  { path: '**', redirectTo: '' }
];



