import { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where,
  orderBy 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { generateImageHash } from '../utils/imageUtils';

export const useFirebase = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Image operations
  const uploadImage = async (file, metadata) => {
    setLoading(true);
    setError(null);
    try {
      const hash = await generateImageHash(file);
      
      // Check for duplicates
      const imagesRef = collection(db, 'images');
      const q = query(imagesRef, where('hash', '==', hash));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        throw new Error('This image already exists in the library');
      }
      
      // Upload to storage
      const storageRef = ref(storage, `images/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);
      
      // Save metadata to Firestore
      const imageDoc = await addDoc(collection(db, 'images'), {
        ...metadata,
        url: downloadURL,
        storagePath: uploadResult.ref.fullPath,
        hash,
        uploadedAt: new Date().toISOString(),
        usageCount: 0
      });
      
      setLoading(false);
      return { id: imageDoc.id, url: downloadURL, ...metadata };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const fetchImages = async () => {
    setLoading(true);
    setError(null);
    try {
      const imagesRef = collection(db, 'images');
      const q = query(imagesRef, orderBy('uploadedAt', 'desc'));
      const snapshot = await getDocs(q);
      const images = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLoading(false);
      return images;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const updateImage = async (imageId, updates) => {
    setLoading(true);
    setError(null);
    try {
      const imageRef = doc(db, 'images', imageId);
      await updateDoc(imageRef, updates);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const deleteImage = async (imageId, storagePath) => {
    setLoading(true);
    setError(null);
    try {
      // Delete from storage
      if (storagePath) {
        const storageRef = ref(storage, storagePath);
        await deleteObject(storageRef);
      }
      
      // Delete from Firestore
      await deleteDoc(doc(db, 'images', imageId));
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Mood board operations
  const saveMoodBoard = async (boardData) => {
    setLoading(true);
    setError(null);
    try {
      if (boardData.id) {
        const boardRef = doc(db, 'moodboards', boardData.id);
        await updateDoc(boardRef, {
          ...boardData,
          updatedAt: new Date().toISOString()
        });
      } else {
        const boardDoc = await addDoc(collection(db, 'moodboards'), {
          ...boardData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        boardData.id = boardDoc.id;
      }
      setLoading(false);
      return boardData;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const fetchMoodBoards = async () => {
    setLoading(true);
    setError(null);
    try {
      const boardsRef = collection(db, 'moodboards');
      const q = query(boardsRef, orderBy('updatedAt', 'desc'));
      const snapshot = await getDocs(q);
      const boards = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLoading(false);
      return boards;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const deleteMoodBoard = async (boardId) => {
    setLoading(true);
    setError(null);
    try {
      await deleteDoc(doc(db, 'moodboards', boardId));
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  return {
    loading,
    error,
    uploadImage,
    fetchImages,
    updateImage,
    deleteImage,
    saveMoodBoard,
    fetchMoodBoards,
    deleteMoodBoard
  };
};
