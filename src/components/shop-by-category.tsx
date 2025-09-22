
import type { Category } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";
import { Card } from "./ui/card";
import { ArrowRight } from "lucide-react";

interface ShopByCategoryProps {
    categories: Category[];
}

export function ShopByCategory({ categories }: ShopByCategoryProps) {
    if (!categories || categories.length === 0) {
        return null;
    }

    return (
        <section id="shop-by-category" className="py-16 lg:py-24 bg-secondary">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl lg:text-4xl font-headline text-center mb-12">Shop by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {categories.map((category) => (
                        <Link key={category.id} href={`/products?category=${category.name}`} className="group block">
                            <Card className="overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
                                <div className="relative aspect-square w-full">
                                    <Image
                                        src={category.imageUrl || `https://picsum.photos/seed/${category.id}/400/400`}
                                        alt={category.name}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                        data-ai-hint="jewelry category"
                                    />
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
                                </div>
                                <div className="p-4 bg-background">
                                    <h3 className="font-semibold text-lg text-foreground flex items-center justify-between">
                                        {category.name}
                                        <ArrowRight className="h-5 w-5 text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"/>
                                    </h3>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
