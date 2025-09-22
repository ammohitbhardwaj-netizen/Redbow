
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Category } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface ProductFiltersProps {
  categories: Category[];
  onFilterChange: (filters: { category: string; sortBy: string; searchQuery: string }) => void;
  initialCategory: string;
  initialSort: string;
  initialSearch: string;
}

export function ProductFilters({ categories, onFilterChange, initialCategory, initialSort, initialSearch }: ProductFiltersProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const searchQuery = initialSearch;

  useEffect(() => {
    setSelectedCategory(initialCategory);
    setSortBy(initialSort);
  }, [initialCategory, initialSort]);

  useEffect(() => {
    onFilterChange({
        category: selectedCategory,
        sortBy,
        searchQuery
    });
  }, [selectedCategory, sortBy, searchQuery, onFilterChange]);

  const allCategories = [{ id: 'all', name: 'All' }, ...categories];

  return (
    <div className="flex flex-col gap-4 mb-8">
       <div className="flex flex-col md:flex-row items-center justify-end gap-4">
            <div className="flex items-center gap-2 w-full md:w-auto">
                <Label htmlFor='sort-by' className="text-muted-foreground whitespace-nowrap">Sort by</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger id='sort-by' className='w-full md:w-[180px]'>
                    <SelectValue placeholder="Sort products" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
                </Select>
            </div>
      </div>
      
      {!searchQuery && (
        <Carousel
          opts={{
            align: "start",
            dragFree: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2">
            {allCategories.map((category) => (
              <CarouselItem key={category.id} className="pl-2 basis-auto">
                <Button
                  variant={selectedCategory === category.name ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.name)}
                  className={cn(
                    "rounded-full whitespace-nowrap",
                    selectedCategory === category.name && "font-bold"
                  )}
                >
                  {category.name}
                </Button>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      )}
    </div>
  );
}
