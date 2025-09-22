
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import type { Category } from '@/lib/types';

interface SearchInputProps {
  categories: Category[];
  onSearch?: () => void;
}

export function SearchInput({ categories, onSearch }: SearchInputProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      // Check if the query matches a category name (case-insensitive)
      const matchingCategory = categories.find(
        (category) => category.name.toLowerCase() === trimmedQuery.toLowerCase()
      );

      if (matchingCategory) {
        router.push(`/products?category=${encodeURIComponent(matchingCategory.name)}`);
      } else {
        router.push(`/products?q=${encodeURIComponent(trimmedQuery)}`);
      }
      onSearch?.(); // Optional callback for mobile menu
    }
  };

  return (
    <form onSubmit={handleSearch} className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search products or categories..."
        className="pl-10 h-9"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </form>
  );
}
