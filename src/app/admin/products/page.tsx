'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { AddProductButton } from './_components/buttons';
import { ProductsTable } from './_components/table';
import { useAppContext } from '@/context/AppContext';

// Define the type for a product for type safety
export interface Product {
    id: string | number;
    name: string;
    category: string;
    category_id?: number;
    price: number;
    stock: number;
    stock_quantity?: number;
    imageUrl?: string;
    image_url?: string;
    createdAt: string;
    created_at?: string;
}

export default function ProductsPage() {
    const { products: ctxProducts, isProductsLoading } = useAppContext();

    // convert context products to table-friendly shape
    const products: Product[] = ctxProducts.map(p => ({
        id: p.id,
        name: p.name,
        category: (p as any).category_name || p.category || 'Uncategorized',
        category_id: p.categoryId || p.category_id,
        price: p.price,
        stock: p.stock_quantity || p.stock || 0,
        image_url: p.imageUrls?.[0] || p.image_url,
        createdAt: p.createdAt || p.created_at || new Date().toISOString(),
    }));

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Products</CardTitle>
                    <CardDescription>
                        {isProductsLoading ? 'Loading products...' : `Manage your store's products (${products.length} found).`}
                    </CardDescription>
                </div>
                <AddProductButton />
            </CardHeader>
            <CardContent>
                <ProductsTable data={products} />
            </CardContent>
        </Card>
    );
}

