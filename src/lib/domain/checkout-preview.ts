export type CheckoutPreview = {
	subtotal: number;
	discount: number;
	shipping: number;
	tax: number;
	taxLabel: string | null;
	codFee: number;
	total: number;
	couponMessage: string | null;
	discountSource?: 'membership' | 'coupon' | null;
	freeShipping: boolean;
	/** Secondary display total when multi-currency regional flag is on (e.g. MMK). */
	displayTotalLabel?: string | null;
};
