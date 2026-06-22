import type { Locator } from "@playwright/test";

export const pickTwoProducts = <T>(array: T[]): [T, T] => {
	if (array.length < 2) {
		throw new Error("Number of available products is less than 2");
	}

	const a = Math.floor(Math.random() * array.length);
	let b = Math.floor(Math.random() * (array.length - 1));
	if (b >= a) b++;

	return [array[a], array[b]];
};

export const getPrice = async (element: Locator): Promise<number> => {
	const initPrice = await element.innerText();
	const regex = /\d+(?:[.,]\d+)?/;
	const matchedPrice = initPrice.match(regex);

	if (!matchedPrice) {
		throw new Error(`Cannot parse price: ${initPrice}`);
	}

	return parseFloat(matchedPrice[0].replace(",", "."));
};
