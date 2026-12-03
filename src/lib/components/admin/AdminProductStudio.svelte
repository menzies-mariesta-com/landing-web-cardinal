<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { submitPageAction } from '#lib/admin/form-action.ts';
	import AdminSoftUndoButton from '#lib/components/admin/AdminSoftUndoButton.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import BulkMediaUploadField from '#lib/components/admin/BulkMediaUploadField.svelte';
	import MediaUploadField from '#lib/components/admin/MediaUploadField.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import { publicUrlForKey } from '#lib/media/urls.ts';
	import { LINEAGE_NAV } from '#lib/domain/lineage.ts';
	import { toasts } from '#lib/ui/toast.svelte.ts';
	type ProductRow = {
		id: number;
		title: string;
		slug: string;
		status: string;
		profileImageKey: string | null;
		coverImageKey: string | null;
	};

	type GalleryRow = {
		id: number;
		productId: number;
		storageKey: string;
		mediaType: string;
	};

	type CategoryOption = { id: number; name: string; parentId: number | null };

	let {
		products,
		gallery,
		categories,
		catalogBaseCurrency,
		createdProductId = null
	}: {
		products: ProductRow[];
		gallery: GalleryRow[];
		categories: CategoryOption[];
		catalogBaseCurrency: string;
		createdProductId?: number | null;
	} = $props();

	type StudioTab = 'create' | 'media';
	let tab = $state<StudioTab>('create');
	let mediaProductId = $state('');
	let studioInitialized = $state(false);
	let createSlugTouched = $state(false);
	let createTitle = $state('');
	let createSlug = $state('');
	let studioProducts = $state<ProductRow[]>([]);
	let studioGallery = $state<GalleryRow[]>([]);
	let hiddenGalleryIds = $state<Set<number>>(new Set());

	const mediaProductIdNum = $derived(Number(mediaProductId));
	const selectedProduct = $derived(studioProducts.find((p) => p.id === mediaProductIdNum));
	const productGallery = $derived(
		studioGallery.filter(
			(g) => g.productId === mediaProductIdNum && !hiddenGalleryIds.has(g.id)
		)
	);

	$effect(() => {
		studioProducts = products.map((p) => ({ ...p }));
		studioGallery = gallery.map((g) => ({
			id: g.id,
			productId: g.productId,
			storageKey: g.storageKey,
			mediaType: g.mediaType
		}));
	});

	$effect(() => {
		if (studioInitialized) return;
		tab = studioProducts.length > 0 ? 'media' : 'create';
		mediaProductId = String(studioProducts[0]?.id ?? '');
		studioInitialized = true;
	});

	$effect(() => {
		if (createdProductId != null) {
			mediaProductId = String(createdProductId);
			tab = 'media';
		}
	});

	$effect(() => {
		if (!createSlugTouched && createTitle.trim()) {
			createSlug = slugify(createTitle);
		}
	});

	function slugify(title: string) {
		return title
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '');
	}

	function patchProductImage(productId: number, kind: 'profile' | 'cover', storageKey: string) {
		studioProducts = studioProducts.map((p) =>
			p.id === productId
				? {
						...p,
						profileImageKey: kind === 'profile' ? storageKey : p.profileImageKey,
						coverImageKey: kind === 'cover' ? storageKey : p.coverImageKey
					}
				: p
		);
	}

	async function attachProfile(key: string) {
		const result = await submitPageAction<{ kind: 'profile'; productId: number; storageKey: string }>(
			'setProfile',
			{ productId: mediaProductId, storageKey: key }
		);
		patchProductImage(result.productId, 'profile', result.storageKey);
		void invalidateAll();
	}

	async function attachCover(key: string) {
		const result = await submitPageAction<{ kind: 'cover'; productId: number; storageKey: string }>(
			'setCover',
			{ productId: mediaProductId, storageKey: key }
		);
		patchProductImage(result.productId, 'cover', result.storageKey);
		void invalidateAll();
	}

	async function attachGalleryItem(key: string, contentType: string) {
		const result = await submitPageAction<{
			item: { id: number; productId: number; storageKey: string; mediaType: string };
		}>('addGallery', {
			productId: mediaProductId,
			storageKey: key,
			contentType
		});
		studioGallery = [
			...studioGallery,
			{
				id: result.item.id,
				productId: result.item.productId,
				storageKey: result.item.storageKey,
				mediaType: result.item.mediaType
			}
		];
		void invalidateAll();
	}

	async function attachGalleryBulk(items: { key: string; contentType: string }[]) {
		const result = await submitPageAction<{
			items: { id: number; productId: number; storageKey: string; mediaType: string }[];
		}>('addGalleryBulk', {
			productId: mediaProductId,
			storageKey: items.map((i) => i.key),
			contentType: items.map((i) => i.contentType)
		});
		const rows = (result.items ?? []).map((item) => ({
			id: item.id,
			productId: item.productId,
			storageKey: item.storageKey,
			mediaType: item.mediaType
		}));
		studioGallery = [...studioGallery, ...rows];
		void invalidateAll();
	}

	function hideGalleryItem(id: number) {
		hiddenGalleryIds = new Set([...hiddenGalleryIds, id]);
	}

	function restoreGalleryItem(id: number) {
		const next = new Set(hiddenGalleryIds);
		next.delete(id);
		hiddenGalleryIds = next;
	}

	async function commitRemoveGallery(id: number) {
		try {
			await submitPageAction('removeGallery', { imageId: String(id) });
			studioGallery = studioGallery.filter((g) => g.id !== id);
			restoreGalleryItem(id);
			void invalidateAll();
		} catch (e) {
			restoreGalleryItem(id);
			toasts.push({
				variant: 'error',
				title: 'Remove failed',
				message: e instanceof Error ? e.message : 'Could not remove item'
			});
		}
	}
</script>

<section class="c-card p-5">
	<header class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-bold text-ink">Product studio</h2>
			<p class="mt-1 max-w-2xl text-xs text-ink-muted">
				Create a product and attach profile, cover, and gallery media in one place. Profile is the round PDP
				thumbnail; cover is the gallery hero; gallery items fill the carousel.
			</p>
		</div>
		<nav class="flex gap-1 rounded-lg border border-border bg-surface-muted/50 p-0.5 text-xs font-medium">
			<button
				type="button"
				class="rounded-md px-3 py-1.5 transition-colors {tab === 'create' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}"
				onclick={() => (tab = 'create')}
			>
				New product
			</button>
			<button
				type="button"
				class="rounded-md px-3 py-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 {tab === 'media' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}"
				disabled={studioProducts.length === 0}
				onclick={() => (tab = 'media')}
			>
				Media
			</button>
		</nav>
	</header>

	{#if tab === 'create'}
		<form
			id="adm-product-create"
			method="post"
			action="?/create"
			class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
		>
			<div class="sm:col-span-2 lg:col-span-3">
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-title">Title</label>
				<input
					id="adm-create-title"
					class="c-input mt-1"
					name="title"
					placeholder="Genesis Piece 18"
					required
					bind:value={createTitle}
				/>
			</div>
			<div>
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-slug">Slug</label>
				<input
					id="adm-create-slug"
					class="c-input mt-1 font-mono text-xs"
					name="slug"
					placeholder="genesis-piece-18"
					required
					bind:value={createSlug}
					oninput={() => (createSlugTouched = true)}
				/>
			</div>
			<div>
				<span class="block text-xs font-medium text-ink-muted">Category</span>
				<HoverSelect
					class="mt-1"
					name="categoryId"
					required
					placeholder="Category…"
					options={categories.map((c) => ({
						value: String(c.id),
						label: `${c.parentId ? '— ' : ''}${c.name}`
					}))}
				/>
			</div>
			<div>
				<span class="block text-xs font-medium text-ink-muted">Lineage</span>
				<HoverSelect
					class="mt-1"
					name="lineage"
					value="relic"
					options={LINEAGE_NAV.map((l) => ({ value: l.tag, label: l.label }))}
				/>
			</div>
			<div>
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-sku">SKU</label>
				<input id="adm-create-sku" class="c-input mt-1 font-mono text-xs" name="sku" placeholder="SKU-001" required />
			</div>
			<div>
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-price">
					Price ({catalogBaseCurrency})
				</label>
				<input
					id="adm-create-price"
					class="c-input mt-1"
					name="price"
					type="number"
					step={catalogBaseCurrency === 'MMK' ? '1' : '0.01'}
					min="0"
					placeholder="0"
					required
				/>
			</div>
			<div>
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-stock">Opening stock</label>
				<input id="adm-create-stock" class="c-input mt-1" name="stock" type="number" min="0" placeholder="0" />
			</div>
			<div class="sm:col-span-2 lg:col-span-3">
				<label class="block text-xs font-medium text-ink-muted" for="adm-create-desc">Description</label>
				<textarea
					id="adm-create-desc"
					class="c-input mt-1"
					name="description"
					placeholder="Optional product copy for the PDP"
					rows="3"
				></textarea>
			</div>
			<div class="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
				<button class="c-btn-primary c-btn-sm" type="submit">Create &amp; attach media</button>
				<p class="text-xs text-ink-muted">After save you land on Media with this product selected.</p>
			</div>
		</form>
		<AdminStickySaveBar formId="adm-product-create" label="Create product" />
	{:else if studioProducts.length === 0}
		<p class="mt-6 text-sm text-ink-muted">No products yet. Use New product to create one first.</p>
	{:else}
		<div class="mt-6 flex flex-wrap items-end gap-4 border-b border-border pb-4">
			<label class="min-w-[12rem] flex-1 text-xs font-medium text-ink-muted">
				Product
				<HoverSelect
					class="mt-1 max-w-md"
					bind:value={mediaProductId}
					options={studioProducts.map((p) => ({
						value: String(p.id),
						label: `${p.title}${p.status === 'draft' ? ' (draft)' : ''}`
					}))}
				/>
			</label>
			{#if selectedProduct}
				<div class="flex flex-wrap items-center gap-2 text-xs">
					<span class="c-badge capitalize">{selectedProduct.status}</span>
					<span class="font-mono text-ink-muted">{selectedProduct.slug}</span>
					<a
						class="c-btn-ghost c-btn-sm text-brand no-underline"
						href={`/p/${selectedProduct.slug}`}
						target="_blank"
						rel="noopener"
					>
						View PDP
					</a>
				</div>
			{/if}
		</div>

		{#if !mediaProductIdNum || !selectedProduct}
			<p class="mt-4 text-sm text-ink-muted">Choose a product to upload media.</p>
		{:else}
			<div class="mt-6 grid gap-4 lg:grid-cols-2">
				<article class="rounded-lg border border-border bg-surface-muted/30 p-4">
					<h3 class="text-xs font-bold uppercase tracking-wide text-ink-muted">Profile</h3>
					<p class="mt-0.5 text-xs text-ink-muted">Round thumbnail on the product page.</p>
					<div class="mt-3 flex flex-wrap items-start gap-4">
						<div
							class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface"
						>
							{#if selectedProduct.profileImageKey}
								<img
									src={publicUrlForKey(selectedProduct.profileImageKey)}
									alt=""
									class="h-full w-full object-cover"
								/>
							{:else}
								<span class="text-[10px] text-ink-muted">No image</span>
							{/if}
						</div>
						<div class="min-w-0 flex-1">
							<MediaUploadField
								label="Replace profile"
								accept="image/jpeg,image/png,image/webp"
								scope="product"
								productId={mediaProductIdNum}
								onuploaded={async ({ key }) => attachProfile(key)}
							/>
						</div>
					</div>
				</article>

				<article class="rounded-lg border border-border bg-surface-muted/30 p-4">
					<h3 class="text-xs font-bold uppercase tracking-wide text-ink-muted">Cover</h3>
					<p class="mt-0.5 text-xs text-ink-muted">Hero frame in the PDP gallery.</p>
					<div class="mt-3 flex flex-wrap items-start gap-4">
						<div
							class="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface"
						>
							{#if selectedProduct.coverImageKey}
								<img
									src={publicUrlForKey(selectedProduct.coverImageKey)}
									alt=""
									class="h-full w-full object-cover"
								/>
							{:else}
								<span class="text-[10px] text-ink-muted">No image</span>
							{/if}
						</div>
						<div class="min-w-0 flex-1">
							<MediaUploadField
								label="Replace cover"
								accept="image/jpeg,image/png,image/webp"
								scope="product"
								productId={mediaProductIdNum}
								onuploaded={async ({ key }) => attachCover(key)}
							/>
						</div>
					</div>
				</article>
			</div>

			<div class="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
				<MediaUploadField
					label="Add gallery item"
					scope="product"
					productId={mediaProductIdNum}
					onuploaded={async ({ key, contentType }) => attachGalleryItem(key, contentType)}
				/>
				<BulkMediaUploadField
					label="Bulk gallery upload"
					scope="product"
					productId={mediaProductIdNum}
					onuploaded={async ({ items }) => attachGalleryBulk(items)}
				/>
			</div>

			<div class="mt-6">
				<h3 class="text-xs font-bold text-ink">
					Gallery
					<span class="ml-1 font-normal text-ink-muted">({productGallery.length})</span>
				</h3>
				{#if productGallery.length === 0}
					<p class="mt-2 text-xs text-ink-muted">No carousel items yet. Add images or video above.</p>
				{:else}
					<ul class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
						{#each productGallery as g (g.id)}
							<li class="c-card group overflow-hidden p-2">
								{#if g.mediaType === 'video'}
									<div
										class="flex aspect-square items-center justify-center rounded bg-surface-muted text-center text-[10px] font-mono text-ink-muted"
									>
										video
									</div>
								{:else}
									<img
										src={publicUrlForKey(g.storageKey)}
										alt=""
										class="aspect-square w-full rounded object-cover"
									/>
								{/if}
								<div class="mt-2 [&_button]:w-full">
									<AdminSoftUndoButton
										label="Remove gallery item"
										onsubmit={() => commitRemoveGallery(g.id)}
										onschedule={() => hideGalleryItem(g.id)}
										onundo={() => restoreGalleryItem(g.id)}
									>
										<span class="w-full">Remove</span>
									</AdminSoftUndoButton>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	{/if}
</section>