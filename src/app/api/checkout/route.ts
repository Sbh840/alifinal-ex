import { NextRequest, NextResponse } from 'next/server';
import { createPayment } from '@/lib/shurjopay';
import { pool } from '@/lib/mysql';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, address, cart } = body;

    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json({ error: 'empty cart' }, { status: 400 });
    }

    // Normalize cart items
    const items = cart.map((c: any) => ({ productId: Number(c.productId), quantity: Number(c.quantity) || 1 }));
    const productIds = items.map((i: any) => i.productId);

    const conn = await pool.getConnection();
    try {
      // Fetch product prices from DB to prevent client-side tampering
      const [rows] = await conn.query(`SELECT id, price FROM products WHERE id IN (${productIds.map(() => '?').join(',')})`, productIds);
      const dbProducts: Record<number, any> = {};
      (rows as any[]).forEach((r) => (dbProducts[r.id] = r));

      let amount = 0;
      for (const it of items) {
        const p = dbProducts[it.productId];
        if (!p) return NextResponse.json({ error: `product ${it.productId} not found` }, { status: 400 });
        amount += Number(p.price) * it.quantity;
      }

      // create an order record (associate user if session present)
      const sessionCookie = (req as any).cookies?.get?.('session')?.value;
      let userId: number | null = null;
      if (sessionCookie) {
        try {
          const user = JSON.parse(sessionCookie);
          userId = user?.id || null;
        } catch (err) {
          userId = null;
        }
      }

      await conn.beginTransaction();
      const [orderResult] = await conn.execute(
        'INSERT INTO orders (user_id, total, currency, status, shipping_name, shipping_address, shipping_phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, amount, 'BDT', 'pending', name || null, address || null, phone || null]
      );

      const dbOrderId = (orderResult as any).insertId;

      for (const it of items) {
        const p = dbProducts[it.productId];
        await conn.execute(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
          [dbOrderId, it.productId, it.quantity, Number(p.price)]
        );
      }

      await conn.commit();

      // Create payment with ShurjoPay (use DB order id as external order id)
      const orderIdForPayment = String(dbOrderId);
      const resp = await createPayment({ orderId: orderIdForPayment, amount, name, email, phone, address });
      const paymentUrl = resp?.payment_url || resp?.redirect_url || resp?.url || resp?.paymentUrl || null;

      return NextResponse.json({ orderId: dbOrderId, amount, paymentUrl, raw: resp });
    } catch (dbErr) {
      await conn.rollback();
      throw dbErr;
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error('checkout error:', err);
    return NextResponse.json({ error: 'server_error', details: String(err) }, { status: 500 });
  }
}
