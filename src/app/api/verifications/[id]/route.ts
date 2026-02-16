import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/mysql';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sessionCookie = req.cookies.get('session');
    if (!sessionCookie?.value) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = JSON.parse(sessionCookie.value);
    if (!user.isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const body = await req.json();
    const { status, adminMessage } = body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Update verification row
      await conn.execute(
        'UPDATE verifications SET status = ?, admin_message = ? WHERE id = ?',
        [status, adminMessage || null, id]
      );

      // If approved: create seller record and mark user as verified/seller
      if (status === 'approved') {
        const [[ver]] = (await conn.query('SELECT user_id, company_name FROM verifications WHERE id = ?', [id])) as any;
        const userId = ver.user_id;
        const companyName = ver.company_name || null;

        // Insert seller if not exists
        const [existingSeller] = await conn.execute('SELECT id FROM sellers WHERE user_id = ? LIMIT 1', [userId]);
        if ((existingSeller as any[]).length === 0) {
          await conn.execute('INSERT INTO sellers (user_id, store_name, business_email) VALUES (?, ?, ?)', [userId, companyName, null]);
        }

        // Update users table to set role and is_business_verified
        await conn.execute('UPDATE users SET role = ?, is_business_verified = ? WHERE id = ?', ['seller', 1, userId]);
      }

      await conn.commit();

      // Return updated verification
      const [rows] = await conn.execute('SELECT v.*, u.email, u.username FROM verifications v JOIN users u ON v.user_id = u.id WHERE v.id = ?', [id]);
      return NextResponse.json({ success: true, data: (rows as any[])[0] });
    } catch (dbErr) {
      await conn.rollback();
      throw dbErr;
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Update verification error:', err);
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.execute('SELECT v.*, u.email, u.username FROM verifications v JOIN users u ON v.user_id = u.id WHERE v.id = ?', [id]);
      if ((rows as any[]).length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: (rows as any[])[0] });
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Get verification error:', err);
    return NextResponse.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}
