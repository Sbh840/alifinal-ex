import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/mysql';

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('session');
    const conn = await pool.getConnection();
    try {
      // If admin, return all verifications
      const user = sessionCookie?.value ? JSON.parse(sessionCookie.value) : null;
      if (user && user.isAdmin) {
        const [rows] = await conn.execute(
          `SELECT v.*, u.email, u.username FROM verifications v JOIN users u ON v.user_id = u.id ORDER BY v.created_at DESC`
        );
        return NextResponse.json(rows);
      }

      // Otherwise return verifications for the current user (if authenticated)
      if (!user) return NextResponse.json([]);

      const [rows] = await conn.execute(
        `SELECT v.*, u.email, u.username FROM verifications v JOIN users u ON v.user_id = u.id WHERE v.user_id = ? ORDER BY v.created_at DESC`,
        [user.id]
      );
      return NextResponse.json(rows);
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Get verifications error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('session');
    if (!sessionCookie?.value) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = JSON.parse(sessionCookie.value);
    const body = await req.json();
    const { companyName, registrationNumber, address, certificateUrl, taxIdUrl } = body;

    if (!companyName) return NextResponse.json({ error: 'Company name required' }, { status: 400 });

    const conn = await pool.getConnection();
    try {
      const [result] = await conn.execute(
        `INSERT INTO verifications (user_id, company_name, registration_number, address, certificate_url, tax_id_url, status)
         VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
        [user.id, companyName, registrationNumber || null, address || null, certificateUrl || null, taxIdUrl || null]
      );

      const insertId = (result as any).insertId;
      const [rows] = await conn.execute('SELECT * FROM verifications WHERE id = ?', [insertId]);
      return NextResponse.json({ success: true, data: (rows as any[])[0] });
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Create verification error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
