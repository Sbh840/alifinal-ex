import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/mysql';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.execute('SELECT * FROM products WHERE id = ?', [id]);

      if ((rows as any[]).length === 0) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      const product = (rows as any[])[0];

      // Get images for this product
      const [images] = await conn.execute(
        'SELECT url, alt_text FROM product_images WHERE product_id = ?',
        [product.id]
      );

      return NextResponse.json({
        success: true,
        data: {
          id: product.id,
          name: product.name,
          description: product.description,
          price: parseFloat(product.price),
          categoryId: product.category_id,
          imageUrls: (images as any[]).length > 0 ? (images as any[]).map(img => img.url) : [],
          stock: product.stock_quantity,
          sellerId: product.seller_id,
        },
      });
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Get product error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify seller/admin (check session cookie)
    const sessionCookie = req.cookies.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = JSON.parse(sessionCookie.value);
    if (!user.isAdmin && !user.isSeller) {
      return NextResponse.json(
        { error: 'Only sellers and admins can delete products' },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const conn = await pool.getConnection();
    try {
      // Verify product exists and check ownership
      const [product] = await conn.execute('SELECT seller_id FROM products WHERE id = ?', [id]);
      if ((product as any[]).length === 0) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      const productData = (product as any[])[0];
      if (!user.isAdmin && productData.seller_id !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      await conn.beginTransaction();

      // Delete product images first (due to foreign key constraints)
      await conn.execute('DELETE FROM product_images WHERE product_id = ?', [id]);

      // Delete order items for this product
      await conn.execute('DELETE FROM order_items WHERE product_id = ?', [id]);

      // Delete the product
      await conn.execute('DELETE FROM products WHERE id = ?', [id]);

      await conn.commit();

      return NextResponse.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (dbErr) {
      await conn.rollback();
      throw dbErr;
    } finally {
      conn.release();
    }
  } catch (err: any) {
    console.error('Delete product error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
