'use client';

import * as React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { Product } from '../page'; // Importing the Product type

// Delete product using context API
// (previous placeholder function removed)

export function ProductsTable({ data }: { data: Product[] }) {
    const { toast } = useToast();
    const router = useRouter();
    const { removeProduct } = useAppContext();
    const [isPending, startTransition] = React.useTransition();

    const handleDelete = (productId: string | number) => {
        if (isPending) return;

        startTransition(async () => {
            try {
                await removeProduct(String(productId));
                toast({ title: 'Product deleted' });
                router.refresh();
            } catch (err) {
                toast({ variant: 'destructive', title: 'Delete failed' });
            }
        });
    };

    if (!data.length) {
        return (
            <div className="border rounded-md">
                <div className="p-8 text-center">
                    <h3 className="text-lg font-semibold">No Products Found</h3>
                    <p className="text-sm text-muted-foreground">
                        Click "Add New Product" to get started.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="hidden md:table-cell">Price</TableHead>
                        <TableHead className="hidden md:table-cell">Stock</TableHead>
                        <TableHead>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell className="hidden sm:table-cell">
                                {product.imageUrl ? (
                                    <img
                                        alt={product.name}
                                        className="aspect-square rounded-md object-cover"
                                        height="64"
                                        src={product.imageUrl}
                                        width="64"
                                    />
                                ) : (
                                    <div className="h-16 w-16 bg-gray-100 rounded-md flex items-center justify-center">
                                        <span className="text-xs text-gray-500">No Image</span>
                                    </div>
                                )}
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{product.category}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                                ৳{product.price.toFixed(2)}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">{product.stock}</TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button aria-haspopup="true" size="icon" variant="ghost">
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Toggle menu</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}/edit`)}>
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                            className="text-red-500" 
                                            onClick={() => handleDelete(product.id)}
                                            disabled={isPending}
                                        >
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
