<script lang="ts">
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const tab = $derived(form?.tab === 'seller' || form?.tab === 'consumer' ? form.tab : data.tab);
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h2 class="text-sm font-bold text-ink">Plans</h2>
		<div class="flex flex-wrap gap-2">
			<a class="c-btn-secondary c-btn-sm" href="/plan" target="_blank" rel="noopener noreferrer">Preview /plan</a>
			{#if tab === 'consumer'}
				<a class="c-btn-secondary c-btn-sm" href="/pricing" target="_blank" rel="noopener noreferrer">Preview /pricing</a>
			{:else}
				<a class="c-btn-secondary c-btn-sm" href="/sell" target="_blank" rel="noopener noreferrer">Preview /sell</a>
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
								<input class="c-input mt-1" name="amountCents" type="number" value={price.amountCents} />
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
			Published seller plans appear on <a class="text-brand" href="/plan">/plan</a> and
			<a class="text-brand" href="/sell">/sell</a>. Sellers apply with the plan slug, then pay after approval.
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
						<input class="c-input mt-1" name="monthlyFeeCents" type="number" value={plan.monthlyFeeCents} />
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
						Marketing features (one per line, on /sell and /plan)
						<textarea class="c-input mt-1" name="features" rows="3"
							>{(plan.features ?? []).join('\n')}</textarea
						>
					</label>
					<label class="text-sm md:col-span-2">
						Dashboard permissions (one per line, e.g. payouts:view)
						<textarea class="c-input mt-1 font-mono text-xs" name="dashboardPermissions" rows="4"
							>{(plan.dashboardPermissions ?? []).join('\n')}</textarea
						>
					</label>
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
					<input class="c-input mt-1" name="monthlyFeeCents" type="number" value="0" />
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
				<label class="text-sm md:col-span-2">
					Dashboard permissions (one per line)
					<textarea
						class="c-input mt-1 font-mono text-xs"
						name="dashboardPermissions"
						rows="3"
						placeholder="dashboard:view&#10;products:view"
					></textarea>
				</label>
				<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit" type="submit">Create seller plan</button>
			</form>
		</div>
	{/if}
</div>