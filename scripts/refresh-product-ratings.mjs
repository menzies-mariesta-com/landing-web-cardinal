#!/usr/bin/env node
/**
 * Recompute product.avg_rating and product.review_count from approved reviews.
 * Usage: node --env-file=.env --import tsx scripts/refresh-product-ratings.mjs
 */
import { refreshAllProductRatings } from '../src/lib/server/reviews/index.ts';

const count = await refreshAllProductRatings();
console.log(`Refreshed ratings for ${count} products`);