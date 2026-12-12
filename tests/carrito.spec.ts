import { test, expect } from '../fixtures/test';

// Caso TC-03: agregar un producto con cantidad 2 desde su página
test('TC-03 agregar un producto con cantidad 2', async ({ productPage, cartPage }) => {
  await productPage.open('Combination Pliers');
  await productPage.addToCart(2);

  await expect(productPage.confirmation).toBeVisible();
  await expect(productPage.cartBadge).toHaveText('2');

  await cartPage.open();
  await expect(cartPage.quantity('Combination Pliers')).toHaveValue('2');

  const unit = await cartPage.unitPrice('Combination Pliers');
  const line = await cartPage.linePrice('Combination Pliers');
  expect(line).toBeCloseTo(unit * 2, 2);
  expect(await cartPage.totalValue()).toBeCloseTo(line - (await cartPage.ecoDiscount()), 1);
});

// Caso TC-06: eliminar un producto y conservar el otro
test('TC-06 eliminar un producto del carrito', async ({ productPage, cartPage }) => {
  await productPage.open('Combination Pliers');
  await productPage.addToCart();
  await expect(productPage.cartBadge).toHaveText('1');

  await productPage.open('Slip Joint Pliers');
  await productPage.addToCart();
  await expect(productPage.cartBadge).toHaveText('2');

  await cartPage.open();
  await cartPage.remove('Combination Pliers');

  await expect(cartPage.row('Combination Pliers')).toHaveCount(0);
  await expect(cartPage.row('Slip Joint Pliers')).toHaveCount(1);
  const line = await cartPage.linePrice('Slip Joint Pliers');
  await expect
    .poll(async () => Math.abs((await cartPage.totalValue()) - (line - (await cartPage.ecoDiscount()))))
    .toBeLessThan(0.05);
});