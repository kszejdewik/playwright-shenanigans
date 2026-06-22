import { faker } from "@faker-js/faker";
import { expect, test } from "@playwright/test";
import { getPrice, pickTwoProducts } from "./helpers/helpers";

test.describe("Saucedemo checkout", () => {
	test.use({
		baseURL: "https://www.saucedemo.com/",
	});

	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("Should be able to checkout", async ({ page }) => {
		const customerName = faker.person.firstName();
		const customerLastName = faker.person.lastName();
		const customerZipCode = faker.location.zipCode();

		await page.getByRole("textbox", { name: "Username" }).fill("standard_user");
		await page.getByRole("textbox", { name: "Password" }).fill("secret_sauce");
		await page.getByRole("button", { name: "Login" }).click();

		await expect(page).toHaveURL(/inventory/);

		const allProducts = await page
			.locator('[data-test="inventory-item"]')
			.all();
		const [product1, product2] = pickTwoProducts(allProducts);
		const product1Price = await getPrice(
			product1.locator('[data-test="inventory-item-price"]'),
		);
		const product2Price = await getPrice(
			product2.locator('[data-test="inventory-item-price"]'),
		);

		const product1Name = await product1
			.locator('[data-test="inventory-item-name"]')
			.innerText();
		const product2Name = await product2
			.locator('[data-test="inventory-item-name"]')
			.innerText();

		test.info().attach("selected-products", {
			body: JSON.stringify(
				{ product1: product1Name, product2: product2Name },
				null,
				2,
			),
			contentType: "application/json",
		});

		await product1.getByRole("button", { name: "Add to cart" }).click();
		await product2.getByRole("button", { name: "Add to cart" }).click();

		await page.locator('[data-test="shopping-cart-link"]').click();

		const cartItems = page.locator('[data-test="inventory-item"]');

		await expect(cartItems).toHaveCount(2);
		await expect(cartItems).toContainText([
			product1Name,
			product2Name,
		]);

		await page.getByRole("button", { name: "Checkout" }).click();
		await page.getByRole("textbox", { name: "First Name" }).fill(customerName);
		await page
			.getByRole("textbox", { name: "Last Name" })
			.fill(customerLastName);
		await page
			.getByRole("textbox", { name: "Zip/Postal Code" })
			.fill(customerZipCode);
		await page.getByRole("button", { name: "Continue" }).click();

		const subtotalPrice = await getPrice(
			page.locator('[data-test="subtotal-label"]'),
		);

		expect(subtotalPrice).toBeCloseTo(product1Price + product2Price, 2);

		await page.getByRole("button", { name: "Finish" }).click();

		await expect(page.locator('[data-test="title"]')).toHaveText(
			"Checkout: Complete!",
		);
		await expect(page.locator('[data-test="complete-header"]')).toHaveText(
			"Thank you for your order!",
		);
	});
});
