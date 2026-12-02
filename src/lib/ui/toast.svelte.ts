export type ToastVariant = 'success' | 'error' | 'info';

export type ToastItem = {
	id: string;
	variant: ToastVariant;
	title: string;
	message?: string;
	actionLabel?: string;
	onAction?: () => void;
};

class ToastHub {
	items = $state<ToastItem[]>([]);

	push(input: {
		variant: ToastVariant;
		title: string;
		message?: string;
		actionLabel?: string;
		onAction?: () => void;
		id?: string;
	}) {
		const id = input.id ?? crypto.randomUUID();
		const { id: _drop, ...rest } = input;
		this.items = [...this.items, { ...rest, id }];
		window.setTimeout(() => this.dismiss(id), 5600);
	}

	dismiss(id: string) {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toasts = new ToastHub();