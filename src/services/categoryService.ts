
import { db } from '@/lib/firebase';
import { Category } from '@/lib/types';
import { collection, getDocs, doc, getDoc, addDoc, serverTimestamp, updateDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore';
import { triggerCacheRevalidation } from '@/lib/cache-client';
import { unstable_noStore as noStore } from 'next/cache';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { adminDb } from '@/lib/firebase/firebase-admin';


const uploadImage = async (imageFile: File): Promise<string> => {
    const storageRef = ref(storage, `category-images/${imageFile.name}-${Date.now()}`);
    const snapshot = await uploadBytes(storageRef, imageFile);
    return await getDownloadURL(snapshot.ref);
};

export const getFeaturedCategories = async (): Promise<Category[]> => {
    if (!adminDb) {
      console.warn("Skipping getFeaturedCategories: Firestore admin is not initialized. Returning default data.");
      return [
          { id: '1', name: 'Necklaces', description: 'Stunning necklaces', imageUrl: 'https://picsum.photos/seed/cat1/400/400', isFeatured: true, createdAt: new Date().toISOString() },
          { id: '2', name: 'Rings', description: 'Beautiful rings', imageUrl: 'https://picsum.photos/seed/cat2/400/400', isFeatured: true, createdAt: new Date().toISOString() },
          { id: '3', name: 'Earrings', description: 'Elegant earrings', imageUrl: 'https://picsum.photos/seed/cat3/400/400', isFeatured: true, createdAt: new Date().toISOString() },
          { id: '4', name: 'Bracelets', description: 'Charming bracelets', imageUrl: 'https://picsum.photos/seed/cat4/400/400', isFeatured: true, createdAt: new Date().toISOString() },
      ];
    }
    try {
        const categoriesCol = collection(adminDb, 'categories');
        const q = query(categoriesCol, where("isFeatured", "==", true));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs
            .map(doc => {
                 const data = doc.data();
                 return {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.seconds ? new Date(data.createdAt.seconds * 1000).toISOString() : new Date().toISOString(),
                 } as Category
            })
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    } catch (error) {
        console.error("Error fetching featured categories: ", error);
        return [];
    }
};


export const getAllCategories = async (): Promise<Category[]> => {
    noStore(); // Ensures fresh data for admin panels
    if (!adminDb) {
      console.warn("Skipping getAllCategories: Firestore admin is not initialized. Returning default data.");
       return [
          { id: '1', name: 'Necklaces', description: 'Stunning necklaces', imageUrl: 'https://picsum.photos/seed/cat1/400/400', isFeatured: true, createdAt: new Date().toISOString() },
          { id: '2', name: 'Rings', description: 'Beautiful rings', imageUrl: 'https://picsum.photos/seed/cat2/400/400', isFeatured: true, createdAt: new Date().toISOString() },
      ];
    }
    try {
        const categoriesCol = collection(adminDb, 'categories');
        const snapshot = await getDocs(categoriesCol);
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs
            .map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.seconds ? new Date(data.createdAt.seconds * 1000).toISOString() : new Date().toISOString(),
                } as Category
            })
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    } catch (error) {
        console.error("Error fetching categories: ", error);
        return [];
    }
};

export const getCategoryById = async (id: string): Promise<Category | null> => {
    try {
        const docRef = doc(db, 'categories', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Category;
        }
        return null;
    } catch (error) {
        console.error(`Error fetching category by id ${id}: `, error);
        return null;
    }
};


export const addCategory = async (category: Omit<Category, 'id' | 'createdAt'> & { image?: File }, imageFile?: File): Promise<void> => {
    try {
        const categoriesCol = collection(db, 'categories');
        
        let imageUrl = category.imageUrl || '';
        if (imageFile) {
            imageUrl = await uploadImage(imageFile);
        }

        const { image, ...categoryData } = category;

        await addDoc(categoriesCol, {
            ...categoryData,
            imageUrl,
            createdAt: serverTimestamp(),
        });
        await triggerCacheRevalidation('categories');
    } catch (error) {
        console.error("Error adding category: ", error);
        throw error;
    }
};

export const updateCategory = async (id: string, data: Partial<Omit<Category, 'id' | 'createdAt'>>, imageFile?: File): Promise<void> => {
    try {
        const categoryRef = doc(db, 'categories', id);
        
        const updateData: Partial<Category> = { ...data };
        
        if (imageFile) {
            updateData.imageUrl = await uploadImage(imageFile);
        }

        await updateDoc(categoryRef, updateData);
        await triggerCacheRevalidation('categories');
    } catch (error) {
        console.error("Error updating category: ", error);
        throw error;
    }
};

export const updateCategoryOrder = async (categories: { id: string; order: number }[]): Promise<void> => {
    try {
        const batch = writeBatch(db);
        categories.forEach(category => {
            const categoryRef = doc(db, 'categories', category.id);
            batch.update(categoryRef, { order: category.order });
        });
        await batch.commit();
        await triggerCacheRevalidation('categories');
    } catch (error) {
        console.error("Error updating category order: ", error);
        throw error;
    }
};


export const deleteCategory = async (id: string): Promise<void> => {
    try {
        const categoryRef = doc(db, 'categories', id);
        // We might want to delete the associated image from storage here in the future
        await deleteDoc(categoryRef);
        await triggerCacheRevalidation('categories');
    } catch (error) {
        console.error("Error deleting category: ", error);
        throw error;
    }
}
