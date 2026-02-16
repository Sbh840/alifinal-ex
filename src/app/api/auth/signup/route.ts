import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/mysql';
import * as bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { username, email, password, name } = await req.json();

    if (!email || !password || !username) {
      return NextResponse.json(
        { error: 'Missing required fields: email, password, username' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Create user
      const [userResult] = await conn.execute(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      const userId = (userResult as any).insertId;

      await conn.commit();

      // Build session user (exclude password)
      const sessionUser = {
        id: userId,
        username: username,
        email,
        role: 'user',
        isSeller: false,
        isAdmin: false,
      };

      const response = NextResponse.json({ success: true, user: sessionUser, message: 'Signup successful' });

      // Set session cookie so user is immediately signed in after signup
      response.cookies.set('session', JSON.stringify(sessionUser), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    } catch (dbErr: any) {
      await conn.rollback();
      if (dbErr.code === 'ER_DUP_ENTRY') {
        return NextResponse.json({ error: 'Email or username already exists' }, { status: 409 });
      }
      throw dbErr;
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 });
  }
}
