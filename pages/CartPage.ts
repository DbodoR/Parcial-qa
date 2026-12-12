import { Page, Locator } from '@playwright/test';

const toNumber = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

export class CartPage {
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.total = page.getByTestId('cart-total');
  }

  async open() {
    await this.page.getByTestId('nav-cart').click();
    await this.total.waitFor();
  }

  row(name: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByTestId('product-title').filter({ hasText: name }) });
  }

  quantity(name: string): Locator {
    return this.row(name).getByTestId('product-quantity');
  }

  async unitPrice(name: string) {
    return toNumber(await this.row(name).getByTestId('product-price').innerText());
  }

  async linePrice(name: string) {
    return toNumber(await this.row(name).getByTestId('line-price').innerText());
  }

  async totalValue() {
    return toNumber(await this.total.innerText());
  }

  // La tienda aplica 5 % de descuento cuando la mayoría de productos son ecológicos
  async ecoDiscount() {
    const eco = this.page.getByTestId('cart-eco-discount');
    return (await eco.isVisible()) ? toNumber(await eco.innerText()) : 0;
  }

  async remove(name: string) {
    await this.row(name).locator('a.btn-danger').click();
  }
}