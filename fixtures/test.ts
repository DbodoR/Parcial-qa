import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';

type User = { email: string; password: string };

type Fixtures = {
  user: User;
  loggedIn: void;
  productPage: ProductPage;
  cartPage: CartPage;
};

export const test = base.extend<Fixtures>({
  // Un usuario nuevo por test: los tests en paralelo no comparten cuenta
  user: async ({ request }, use) => {
    const id = crypto.randomUUID().slice(0, 8);
    const user = { email: `qa.${id}@example.com`, password: `Qa!${id}Zx9` };

    const response = await request.post('https://api.practicesoftwaretesting.com/users/register', {
      headers: { Accept: 'application/json' },
      data: { first_name: 'Qa', last_name: 'Parcial', dob: '2000-01-15', ...user },
    });
    expect(response.status(), await response.text()).toBe(201);

    await use(user);
  },

  // auto: inicia sesión antes de cada test sin que el test lo pida
  loggedIn: [
    async ({ page, user }, use) => {
      await new LoginPage(page).login(user.email, user.password);
      await use();
    },
    { auto: true },
  ],

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});

export { expect };