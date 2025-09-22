
'use server';
import { adminDb } from '@/lib/firebase/firebase-admin';
import { Product } from '@/lib/types';
import { collection, getDocs, query, where, limit, orderBy } from 'firebase/firestore';

const toPlainObject = (product: any): Product => {
    if (!product) return product;
    const plainProduct = { ...product };
    if (product.createdAt?.seconds) {
        plainProduct.createdAt = new Date(product.createdAt.seconds * 1000).toISOString();
    }
    if (product.updatedAt?.seconds) {
        plainProduct.updatedAt = new Date(product.updatedAt.seconds * 1000).toISOString();
    }
    return plainProduct;
};

// This function now fetches directly from Firebase to avoid caching issues.
export const getNewArrivals = async (count: number): Promise<Product[]> => {
    console.log("Attempting to fetch new arrivals...");
    if (!adminDb) {
      console.warn("Skipping getNewArrivals: Firestore admin is not initialized. Returning default data.");
      return [
        { id: '1', name: 'Elegant Diamond Ring', description: 'A ring of pure elegance.', price: 1200, category: 'Rings', stock: 10, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod1/400/400', isNewArrival: true },
        { id: '2', name: 'Golden Necklace', description: 'A necklace that shines.', price: 800, category: 'Necklaces', stock: 5, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod2/400/400', isNewArrival: true, tags: ['popular'] },
        { id: '3', name: 'Sapphire Earrings', description: 'Earrings with a deep blue.', price: 1500, category: 'Earrings', stock: 8, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod3/400/400', isNewArrival: true, tags: ['popular'] },
        { id: '4', name: 'Silver Bracelet', description: 'A simple yet beautiful bracelet.', price: 450, category: 'Bracelets', stock: 15, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod4/400/400', isNewArrival: true },
        { id: '5', name: 'Ruby Pendant', description: 'A fiery red pendant.', price: 950, category: 'Necklaces', stock: 7, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod5/400/400', isNewArrival: true, tags: ['popular'] }
      ].slice(0, count);
    }
    try {
        const productsRef = collection(adminDb, 'products');
        // Query for products that are published and have the 'new' tag.
        const q = query(
            productsRef, 
            where("isPublished", "==", true), 
            where("isNewArrival", "==", true),
            orderBy("createdAt", "desc"), 
            limit(count)
        );
        console.log("Executing Firestore query for new arrivals.");
        const snapshot = await getDocs(q);
        console.log(`Query returned ${snapshot.docs.length} documents.`);

        if (snapshot.empty) {
            console.log("No new arrival products found in the database.");
            return [];
        }
        
        const products = snapshot.docs.map(doc => toPlainObject({ id: doc.id, ...doc.data() }));
        console.log(`Successfully mapped ${products.length} products.`);
        return products;

    } catch (error) {
        console.error("Error fetching new arrivals: ", error);
        return [];
    }
};

// This function now fetches directly from Firebase to avoid caching issues.
export const getTrendingProducts = async (count: number): Promise<Product[]> => {
     if (!adminDb) {
      console.warn("Skipping getTrendingProducts: Firestore admin is not initialized. Returning default data.");
      return [
        { id: '2', name: 'Golden Necklace', description: 'A necklace that shines.', price: 800, category: 'Necklaces', stock: 5, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod2/400/400', isNewArrival: true, tags: ['popular'] },
        { id: '3', name: 'Sapphire Earrings', description: 'Earrings with a deep blue.', price: 1500, category: 'Earrings', stock: 8, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod3/400/400', isNewArrival: true, tags: ['popular'] },
        { id: '5', name: 'Ruby Pendant', description: 'A fiery red pendant.', price: 950, category: 'Necklaces', stock: 7, isPublished: true, imageUrl: 'https://picsum.photos/seed/prod5/400/400', isNewArrival: true, tags: ['popular'] }
      ].slice(0, count);
    }
    try {
        const productsRef = collection(adminDb, 'products');
        const q = query(productsRef, where("tags", "array-contains", "popular"), where("isPublished", "==", true), limit(count));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => toPlainObject({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching trending products: ", error);
        return [];
    }
};
