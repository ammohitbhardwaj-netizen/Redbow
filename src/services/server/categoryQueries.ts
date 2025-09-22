import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/firebase-admin";
import type { Category } from "@/lib/types";
import { cache } from "react";

export const getFeaturedCategories = cache(async () => {
    const categoriesCollection = collection(db, "categories");
    const q = query(categoriesCollection, where("featured", "==", true));
    const querySnapshot = await getDocs(q);
    const featuredCategories = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
    return featuredCategories;
});

export const getAllCategories = cache(async () => {
    const categoriesCollection = collection(db, "categories");
    const querySnapshot = await getDocs(categoriesCollection);
    const allCategories = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
    return allCategories;
});

export const getCategory = cache(async (id: string) => {
    const docRef = doc(db, "categories", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Category;
    } else {
        return null;
    }
});
