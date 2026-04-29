import { supabase, type Order, type OrderStatus, type PaymentMethod } from '../supabase';

interface CreateOrderParams {
  userId: string;
  restaurantId: string;
  items: { menuItemId: string; quantity: number; unitPriceMru: number }[];
  totalMru: number;
  deliveryFeeMru: number;
  paymentMethod: PaymentMethod;
  deliveryAddress?: string;
  notes?: string;
}

export async function createOrder(params: CreateOrderParams): Promise<Order> {
  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      user_id: params.userId,
      restaurant_id: params.restaurantId,
      total_mru: params.totalMru,
      delivery_fee_mru: params.deliveryFeeMru,
      payment_method: params.paymentMethod,
      payment_status: 'pending',
      status: 'pending',
      delivery_address: params.deliveryAddress ?? null,
      notes: params.notes ?? null,
    })
    .select()
    .single();
  if (error) throw error;

  const orderItems = params.items.map((i) => ({
    order_id: order.id,
    menu_item_id: i.menuItemId,
    quantity: i.quantity,
    unit_price_mru: i.unitPriceMru,
  }));
  const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
  if (itemsError) throw itemsError;

  return order;
}

export async function fetchOrder(orderId: string): Promise<Order | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();
  if (error) return null;
  return data;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data ?? [];
}

export function subscribeToOrder(
  orderId: string,
  onUpdate: (order: Order) => void,
) {
  return supabase
    .channel(`order-${orderId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: `id=eq.${orderId}`,
      },
      (payload) => onUpdate(payload.new as Order),
    )
    .subscribe();
}

export function subscribeToDriverLocation(
  driverId: string,
  onUpdate: (lat: number, lng: number) => void,
) {
  return supabase
    .channel(`driver-${driverId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'driver_locations',
        filter: `driver_id=eq.${driverId}`,
      },
      (payload) => {
        const { lat, lng } = payload.new as { lat: number; lng: number };
        onUpdate(lat, lng);
      },
    )
    .subscribe();
}
