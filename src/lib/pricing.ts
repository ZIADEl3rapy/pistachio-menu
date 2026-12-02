import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from './constants';

/**
 * Delivery is free for pickup, or once the subtotal reaches the published
 * threshold. Keeping this rule in one place stops the bag and checkout totals
 * from drifting apart.
 */
export function getDeliveryFee(subtotal: number, isPickup = false): number {
  return isPickup || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}
