/**
 * Clean up demo data from database
 * This script removes all demo products, demo users, and demo banners
 * 
 * Usage: node cleanup-demo.js
 */

require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');

const config = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '3306', 10),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'test',
};

async function cleanupDemoData() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('🧹 Starting cleanup of demo data...\n');

    // 1. Delete demo banners
    console.log('Deleting demo banners...');
    await connection.execute("DELETE FROM home_banners WHERE title LIKE '%Welcome%' OR title LIKE '%Sale%' OR image_url LIKE '%example.com%'");
    await connection.execute("DELETE FROM viva_banners WHERE title LIKE '%Viva%' OR title LIKE '%Promo%' OR image_url LIKE '%example.com%'");

    // 2. Delete demo orders and order items
    console.log('Deleting demo orders...');
    const [orders] = await connection.execute("SELECT id FROM orders WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com')");
    for (const order of orders) {
      await connection.execute('DELETE FROM order_items WHERE order_id = ?', [order.id]);
    }
    await connection.execute("DELETE FROM orders WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com')");

    // 3. Delete demo products and product images
    console.log('Deleting demo products...');
    const [products] = await connection.execute("SELECT id FROM products WHERE name IN ('Wireless Headphones', 'T-Shirt') OR image_url LIKE '%example.com%'");
    for (const product of products) {
      await connection.execute('DELETE FROM product_images WHERE product_id = ?', [product.id]);
    }
    await connection.execute("DELETE FROM products WHERE name IN ('Wireless Headphones', 'T-Shirt') OR image_url LIKE '%example.com%'");

    // 4. Delete demo uploads
    console.log('Deleting demo uploads...');
    await connection.execute("DELETE FROM uploads WHERE url LIKE '%example.com%'");

    // 5. Delete demo sellers
    console.log('Deleting demo sellers...');
    await connection.execute("DELETE FROM sellers WHERE store_name LIKE '%Bob%' OR user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com')");

    // 6. Delete demo users
    console.log('Deleting demo users...');
    await connection.execute("DELETE FROM users WHERE email LIKE '%@example.com' AND email NOT LIKE '%admin%'");

    // 7. Delete demo categories (optional - only if they're placeholders)
    console.log('Deleting demo categories...');
    await connection.execute("DELETE FROM categories WHERE name IN ('Electronics', 'Clothing') AND image_url LIKE '%example.com%'");

    console.log('\n✅ Demo data cleanup completed successfully!');
    console.log('   - Removed demo banners');
    console.log('   - Removed demo orders and order items');
    console.log('   - Removed demo products and product images');
    console.log('   - Removed demo uploads');
    console.log('   - Removed demo sellers');
    console.log('   - Removed demo users');
    console.log('   - Removed demo category images\n');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

cleanupDemoData().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
