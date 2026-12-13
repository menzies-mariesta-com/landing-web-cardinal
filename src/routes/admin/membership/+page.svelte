<script lang="ts">
	import { SELLER_PERMISSION_MATRIX, SELLER_PLAN_STARTER } from '#lib/domain/seller-permissions.ts';
	import { formatGroupedAmount, parseGroupedAmount } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const tab = $derived(form?.tab === 'seller' || form?.tab === 'consumer' ? form.tab : data.tab);
	const sellerResources = Object.keys(SELLER_PERMISSION_MATRIX) as (keyof typeof SELLER_PERMISSION_MATRIX)[];
	const newPlanPermissions = SELLER_PLAN_STARTER;

	function blurGroupedCents(e: FocusEvent) {
		const el = e.currentTarget as HTMLInputElement;
		if (el.value.trim() === '') return;
		const n = parseGroupedAmount(el.value);
		el.value = formatGroupedAmount(n, 0);
	}
</script>

{#snippet dashboardPermissionFields(selected: readonly string[])}
	<fieldset class="md:col-span-2">
		<legend class="text-sm text-ink">Dashboard permissions</legend>
		<p class="mt-1 text-xs text-ink-muted">A shop on this plan can open the boxes you check.</p>
		<div class="mt-2 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
			{#each sellerResources as resource (resource)}
				<fieldset class="rounded-sm border border-border p-3">
					<legend class="px-1 text-xs font-semibold capitalize text-ink">{resource}</legend>
					<ul class="mt-2 space-y-1">
						{#each SELLER_PERMISSION_MATRIX[resource] as action (action)}
							{@const perm = `${resource}:${action}`}
							<li>
								<label class="flex min-h-8 items-center gap-2 text-xs text-ink-muted">
									<input
										type="checkbox"
										name="dashboardPermissions"
										value={perm}
										checked={selected.includes(perm)}
									/>
									{action.replaceAll('_', ' ')}
								</label>
							</li>
						{/each}
					</ul>
				</fieldset>
			{/each}
		</div>
	</fieldset>
{/snippet}

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h2 class="text-sm font-bold text-ink">Plans</h2>
		<div class="flex flex-wrap gap-2">
			<a class="c-btn-secondary c-btn-sm" href="/plan" target="_blank" rel="noopener noreferrer">Preview /plan</a>
			{#if tab === 'consumer'}
				<a class="c-btn-secondary c-btn-sm" href="/pricing" target="_blank" rel="noopener noreferrer">Preview /pricing</a>
			{:else}
				<a class="c-btn-secondary c-btn-sm" href="/pricing#seller" target="_blank" rel="noopener noreferrer">Preview pricing</a>
			{/if}
		</div>
	</div>

	<div class="inline-flex rounded-lg border border-border p-1" role="tablist" aria-label="Plan type">
		<a
			class="min-h-10 rounded-md px-4 py-2 text-sm font-medium no-underline {tab === 'consumer'
				? 'bg-brand text-white'
				: 'text-ink-muted'}"
			href="/admin/membership?tab=consumer"
			role="tab"
			aria-selected={tab === 'consumer'}
		>
			Consumer plans
		</a>
		<a
			class="min-h-10 rounded-md px-4 py-2 text-sm font-medium no-underline {tab === 'seller'
				? 'bg-brand text-white'
				: 'text-ink-muted'}"
			href="/admin/membership?tab=seller"
			role="tab"
			aria-selected={tab === 'seller'}
		>
			Seller plans
		</a>
	</div>

	{#if form?.message}
		<p class="text-sm text-red-600" role="alert">{form.message}</p>
	{/if}

	{#if tab === 'consumer'}
		<p class="text-sm text-ink-muted">
			Published tiers appear on <a class="text-brand" href="/plan">/plan</a> and
			<a class="text-brand" href="/pricing">/pricing</a>. Shoppers use the Purchase CTA to subscribe.
		</p>

		<div class="space-y-8">
			{#each data.plans as plan (plan.id)}
				<form method="post" action="?/savePlan" class="c-card grid gap-3 p-4 md:grid-cols-2">
					<input type="hidden" name="id" value={plan.id} />
					<input type="hidden" name="tab" value="consumer" />
					<label class="text-sm">
						Slug
						<input class="c-input mt-1" name="slug" value={plan.slug} />
					</label>
					<label class="text-sm">
						Display name
						<input class="c-input mt-1" name="name" value={plan.name} />
					</label>
					<label class="text-sm md:col-span-2">
						Tagline
						<input class="c-input mt-1" name="tagline" value={plan.tagline ?? ''} />
					</label>
					<label class="text-sm md:col-span-2">
						Benefits (one per line)
						<textarea class="c-input mt-1" name="benefits" rows="3"
							>{plan.benefits.join('\n')}</textarea
						>
					</label>
					<label class="text-sm">
						Discount bps
						<input class="c-input mt-1" name="percentOffBps" type="number" value={plan.percentOffBps} />
					</label>
					<label class="text-sm">
						Max discount cents
						<input
							class="c-input mt-1"
							name="maxDiscountCents"
							type="number"
							value={plan.maxDiscountCents ?? ''}
						/>
					</label>
					<label class="text-sm">
						Sort order
						<input class="c-input mt-1" name="sortOrder" type="number" value={plan.sortOrder} />
					</label>
					<label class="flex items-center gap-2 text-sm">
						<input type="checkbox" name="freeShipping" checked={plan.freeShipping} /> Free shipping perk
					</label>
					<label class="flex items-center gap-2 text-sm">
						<input type="checkbox" name="highlight" checked={plan.highlight} /> Featured tier
					</label>
					<label class="flex items-center gap-2 text-sm">
						<input type="checkbox" name="isActive" checked={plan.isActive} /> Active (published)
					</label>
					<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit" type="submit">Save {plan.name}</button>
				</form>

				<div class="ml-2 space-y-2 border-l-2 border-border pl-4">
					{#each data.pricesByPlan[plan.id] ?? [] as price (price.id)}
						<form method="post" action="?/savePrice" class="grid gap-2 md:grid-cols-4">
							<input type="hidden" name="id" value={price.id} />
							<input type="hidden" name="planId" value={plan.id} />
							<input type="hidden" name="interval" value={price.interval} />
							<input type="hidden" name="tab" value="consumer" />
							<p class="text-sm font-medium capitalize text-ink md:col-span-4">{price.interval} price</p>
							<label class="text-sm">
								Amount (cents)
								<input
									class="c-input mt-1"
									name="amountCents"
									type="text"
									inputmode="decimal"
									autocomplete="off"
									value={formatGroupedAmount(price.amountCents, 0)}
									onblur={blurGroupedCents}
								/>
							</label>
							<label class="text-sm">
								Currency
								<input class="c-input mt-1" name="currency" value={price.currency} />
							</label>
							<label class="flex items-center gap-2 text-sm">
								<input type="checkbox" name="isActive" checked={price.isActive} /> Active
							</label>
							<button class="c-btn-secondary c-btn-sm" type="submit">Save price</button>
						</form>
					{/each}
				</div>
			{/each}

			<form method="post" action="?/savePlan" class="c-card grid gap-3 border-dashed p-4 md:grid-cols-2">
				<p class="md:col-span-2 text-sm font-semibold text-ink">Publish new consumer plan</p>
				<input type="hidden" name="tab" value="consumer" />
				<label class="text-sm">
					Slug
					<input class="c-input mt-1" name="slug" required placeholder="plus" />
				</label>
				<label class="text-sm">
					Display name
					<input class="c-input mt-1" name="name" required />
				</label>
				<label class="text-sm md:col-span-2">
					Tagline
					<input class="c-input mt-1" name="tagline" />
				</label>
				<label class="text-sm md:col-span-2">
					Benefits (one per line)
					<textarea class="c-input mt-1" name="benefits" rows="2"></textarea>
				</label>
				<label class="text-sm">
					Discount bps
					<input class="c-input mt-1" name="percentOffBps" type="number" value="500" />
				</label>
				<label class="text-sm">
					Sort order
					<input class="c-input mt-1" name="sortOrder" type="number" value="0" />
				</label>
				<label class="flex items-center gap-2 text-sm">
					<input type="checkbox" name="isActive" checked /> Active (published)
				</label>
				<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit" type="submit">Create consumer plan</button>
			</form>
		</div>
	{:else}
		<p class="text-sm text-ink-muted">
			Published seller plans appear on <a class="text-brand" href="/pricing#seller">pricing</a>. The
			application form on that page is reviewed here.
		</p>

		<div class="space-y-8">
			{#each data.sellerPlans as plan (plan.id)}
				<form method="post" action="?/saveSellerPlan" class="c-card grid gap-3 p-4 md:grid-cols-2">
					<input type="hidden" name="id" value={plan.id} />
					<label class="text-sm">
						Slug
						<input class="c-input mt-1" name="slug" value={plan.slug} required />
					</label>
					<label class="text-sm">
						Display name
						<input class="c-input mt-1" name="name" value={plan.name} required />
					</label>
					<label class="text-sm md:col-span-2">
						Tagline
						<input class="c-input mt-1" name="tagline" value={plan.tagline ?? ''} />
					</label>
					<label class="text-sm">
						Monthly fee (cents)
						<input
							class="c-input mt-1"
							name="monthlyFeeCents"
							type="text"
							inputmode="decimal"
							autocomplete="off"
							value={formatGroupedAmount(plan.monthlyFeeCents, 0)}
							onblur={blurGroupedCents}
						/>
					</label>
					<label class="text-sm">
						Commission (bps)
						<input class="c-input mt-1" name="commissionBps" type="number" value={plan.commissionBps} />
					</label>
					<label class="text-sm">
						Sort order
						<input class="c-input mt-1" name="sortOrder" type="number" value={plan.sortOrder} />
					</label>
					<label class="flex items-center gap-2 text-sm md:col-span-2">
						<input type="checkbox" name="isActive" checked={plan.isActive} /> Active (published)
					</label>
					<label class="text-sm md:col-span-2">
						Marketing features (one per line, on the pricing page)
						<textarea class="c-input mt-1" name="features" rows="3"
							>{(plan.features ?? []).join('\n')}</textarea
						>
					</label>
					{@render dashboardPermissionFields(plan.dashboardPermissions ?? [])}
					<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit" type="submit">Save {plan.name}</button>
				</form>
			{/each}

			<form method="post" action="?/saveSellerPlan" class="c-card grid gap-3 border-dashed p-4 md:grid-cols-2">
				<p class="md:col-span-2 text-sm font-semibold text-ink">Publish new seller plan</p>
				<label class="text-sm">
					Slug
					<input class="c-input mt-1" name="slug" required placeholder="growth" />
				</label>
				<label class="text-sm">
					Display name
					<input class="c-input mt-1" name="name" required />
				</label>
				<label class="text-sm md:col-span-2">
					Tagline
					<input class="c-input mt-1" name="tagline" />
				</label>
				<label class="text-sm">
					Monthly fee (cents)
					<input
						class="c-input mt-1"
						name="monthlyFeeCents"
						type="text"
						inputmode="decimal"
						autocomplete="off"
						value={formatGroupedAmount(0, 0)}
						onblur={blurGroupedCents}
					/>
				</label>
				<label class="text-sm">
					Commission (bps)
					<input class="c-input mt-1" name="commissionBps" type="number" value="800" />
				</label>
				<label class="text-sm">
					Sort order
					<input class="c-input mt-1" name="sortOrder" type="number" value="0" />
				</label>
				<label class="flex items-center gap-2 text-sm md:col-span-2">
					<input type="checkbox" name="isActive" checked /> Active (published)
				</label>
				<label class="text-sm md:col-span-2">
					Marketing features (one per line)
					<textarea class="c-input mt-1" name="features" rows="2" placeholder="Unlimited products"></textarea>
				</label>
				{@render dashboardPermissionFields(newPlanPermissions)}
				<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit" type="submit">Create seller plan</button>
			</form>
		</div>
	{/if}
</div>