/** Cardinal storefront return & warranty terms (source of truth for UI + server checks). */

export const STORE_RETURN_WINDOW_DAYS = 7;

export const POLICY_LAST_UPDATED = '2025-12-02';

export const MARIESTA_SUPPORT_EMAIL = 'support@cardinal.mariesta';

export type PolicySection = {
	id: string;
	title: string;
	lead?: string;
	blocks: PolicyBlock[];
};

export type PolicyBlock =
	| { kind: 'p'; text: string }
	| { kind: 'ul'; items: string[] }
	| { kind: 'ol'; items: string[] }
	| { kind: 'note'; text: string }
	| {
			kind: 'table';
			caption?: string;
			headers: string[];
			rows: string[][];
	  }
	| { kind: 'cards'; items: { title: string; body: string }[] };

export const returnAndWarrantyPolicy: PolicySection[] = [
	{
		id: 'overview',
		title: 'Overview',
		lead: 'Cardinal by MARIESTA stands behind what we sell. This page explains three layers of protection: our store return window, manufacturer coverage on branded goods, and our lifetime labor warranty for service.',
		blocks: [
			{
				kind: 'p',
				text: 'Nothing here limits your statutory rights where applicable. When product packaging or a brand’s official policy states stricter or more favorable terms for a specific item, that information appears on the product page and is incorporated by reference for that SKU.'
			},
			{
				kind: 'cards',
				items: [
					{
						title: `${STORE_RETURN_WINDOW_DAYS}-day store returns`,
						body: 'Full refund or exchange on eligible items returned in original condition with proof of purchase.'
					},
					{
						title: 'Manufacturer coverage',
						body: 'Branded goods may include OEM warranty and RMA paths that extend beyond our store window.'
					},
					{
						title: 'Lifetime labor warranty',
						body: 'Cardinal performs covered repair labor at no charge; you pay only parts, materials, and shipping when required.'
					}
				]
			},
			{
				kind: 'table',
				caption: 'Which layer applies when',
				headers: ['Situation', 'Store return (7 days)', 'Manufacturer', 'Cardinal labor'],
				rows: [
					['Change of mind, item unused', 'Yes, if eligible', 'Usually no', 'No'],
					['Defect found within 7 days of delivery', 'Yes', 'May run in parallel', 'After store window if repair needed'],
					['Defect after 7 days', 'No (store window closed)', 'Typically yes', 'Yes for labor on items we sold'],
					['Physical damage from misuse', 'No', 'Unlikely', 'Quoted repair; parts at cost']
				]
			}
		]
	},
	{
		id: 'store-returns',
		title: '7-day store return policy',
		lead: `You may return eligible items to Cardinal within ${STORE_RETURN_WINDOW_DAYS} calendar days of delivery for a refund or exchange, subject to the conditions below.`,
		blocks: [
			{
				kind: 'ul',
				items: [
					'The return window opens on the delivery date shown on your order (or the date you acknowledge receipt for in-store pickup).',
					'Items must be unused, in original condition, with all tags, accessories, manuals, and packaging included unless the item arrived defective.',
					'Proof of purchase (order number or receipt) is required.',
					'Shipping fees on the original order are non-refundable unless the return is due to our error or a confirmed defect.',
					'Refunds are issued to the original payment method after inspection, typically within 5–10 business days once goods are received.',
					'Items marked final sale, personalized, or perishable may be excluded (see Exclusions).'
				]
			},
			{
				kind: 'note',
				text: `To start a return, sign in and open your order under Account → Orders, or contact us within the ${STORE_RETURN_WINDOW_DAYS}-day window with your order number.`
			}
		]
	},
	{
		id: 'manufacturer',
		title: 'Manufacturer & brand product coverage',
		lead: 'Many products are produced and warranted by the original manufacturer (OEM) or brand. Their policies may run longer than our 7-day store return window.',
		blocks: [
			{
				kind: 'p',
				text: 'When you purchase a branded or factory-sealed product, you may also receive the manufacturer’s published warranty, return, and repair terms supplied with the product or on the brand’s website. Cardinal acts as your retailer for the first 7 days under our store policy above.'
			},
			{
				kind: 'ul',
				items: [
					'After the 7-day store window, defect and warranty claims are generally handled under the manufacturer’s process (RMA, authorized service center, or brand support).',
					'We will help you locate the correct manufacturer contact, serial-number requirements, and proof-of-purchase expectations.',
					'Manufacturer turnaround times, freight, and regional restrictions are set by the brand, not Cardinal.',
					'If a manufacturer approves a return or replacement, we coordinate with you on next steps; outcomes follow the brand’s decision.'
				]
			},
			{
				kind: 'note',
				text: 'Product detail pages may summarize manufacturer warranty length where we have verified it. When in doubt, retain your packaging and contact us—we will confirm which policy applies before you ship anything.'
			}
		]
	},
	{
		id: 'warranty',
		title: 'Lifetime labor warranty (Cardinal service pledge)',
		lead: 'For any item sold by Cardinal, MARIESTA provides complimentary manual labor for diagnostics and repair for the life of the product.',
		blocks: [
			{
				kind: 'p',
				text: 'Our labor warranty means qualified Cardinal technicians (or authorized partners) will perform covered repair work without charging labor fees. You pay only for parts, materials, consumables, shipping, and any third-party or manufacturer charges required to complete the repair.'
			},
			{
				kind: 'ul',
				items: [
					'Labor coverage includes inspection, diagnosis, assembly, disassembly, adjustment, and installation of replacement parts you approve.',
					'Parts and materials are billed at cost (or manufacturer list price when sourced through the brand). We provide an estimate before non-trivial parts orders.',
					'Coverage applies to the original purchaser with proof of purchase, or a subsequent owner if the item was legitimately transferred with documentation.',
					'The pledge continues for the product’s useful life while Cardinal or MARIESTA operates service for that product category.'
				]
			},
			{
				kind: 'p',
				text: 'Labor coverage does not apply to damage from misuse, accident, neglect, unauthorized modification, normal wear and tear, cosmetic-only issues, or items where repair is uneconomical or prohibited by law. Batteries, filters, and other consumables are always customer-paid unless a manufacturer defect is confirmed.'
			}
		]
	},
	{
		id: 'how-to',
		title: 'How to request a return, warranty, or repair',
		blocks: [
			{
				kind: 'ol',
				items: [
					'Gather your order number, photos of the issue (if applicable), and serial or model details.',
					'For store returns within 7 days of delivery: submit a return request from your order page or email support with the reason and items involved.',
					'For manufacturer warranty: we will direct you to the brand process or initiate an RMA on your behalf when Cardinal is an authorized channel.',
					'For lifetime labor service: contact support to book intake—bring or ship the item per our instructions. We confirm labor coverage and parts pricing before work proceeds.'
				]
			}
		]
	},
	{
		id: 'exclusions',
		title: 'Exclusions & limitations',
		blocks: [
			{
				kind: 'ul',
				items: [
					'Final sale, custom-made, engraved, or digital goods unless required by law.',
					'Opened health, hygiene, or sealed media products where hygiene or copy protection applies.',
					'Items damaged after delivery due to customer handling.',
					'Fraudulent or abusive return patterns may result in declined requests.',
					'Regional legal restrictions on returns for certain regulated goods (e.g. some tobacco or alcohol categories) where applicable.'
				]
			}
		]
	},
	{
		id: 'contact',
		title: 'Contact',
		blocks: [
			{
				kind: 'p',
				text: `Questions about which policy applies? Email ${MARIESTA_SUPPORT_EMAIL} or visit Contact on this site. Include your order number and a short description—we respond with the correct path (store return, manufacturer, or labor warranty) before you incur shipping costs.`
			}
		]
	}
];

/** Returns `null` if the order is still inside the store return window; otherwise a customer-facing reason string. */
export function storeReturnIneligibleReason(
	deliveredAt: Date | null | undefined,
	now: Date = new Date()
): string | null {
	if (!deliveredAt) {
		return 'Returns open after delivery is confirmed on your order.';
	}
	const ends = new Date(deliveredAt.getTime() + STORE_RETURN_WINDOW_DAYS * 86_400_000);
	if (now <= ends) return null;
	return `The ${STORE_RETURN_WINDOW_DAYS}-day store return window ended on ${ends.toLocaleDateString()}. Manufacturer or labor warranty options may still apply—see Returns & warranty.`;
}