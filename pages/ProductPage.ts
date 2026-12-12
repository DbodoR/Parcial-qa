import { Page, Locator } from '@playwright/test';

export class ProductPage {
  readonly confirmation: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.confirmation = page.getByText('Product added to shopping cart.');
    this.cartBadge = page.getByTestId('cart-quantity');
  }

  async open(name: string) {
    await this.page.goto('/');
    await this.page.getByTestId('search-query').fill(name);
    await this.page.getByTestId('search-submit').click();
    await this.page.getByTestId('product-name').getByText(name, { exact: true }).click();
    await this.page.getByTestId('add-to-cart').waitFor();
  }

  async addToCart(quantity = 1) {
    await this.page.getByTestId('quantity').fill(String(quantity));
    await this.page.getByTestId('add-to-cart').click();
  }
}