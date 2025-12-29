import { useState, useEffect } from 'react';
import { loadLocalImages } from '../utils/localImageLoader';
import useMoodBoardStore from '../store/useMoodBoardStore';

export const useLocalImages = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { setImages } = useMoodBoardStore();

  useEffect(() => {
    const loadImages = async () => {
      try {
        setLoading(true);
        const images = await loadLocalImages();
        setImages(images);
        console.log(`Loaded ${images.length} images from local folders`);
      } catch (err) {
        console.error('Failed to load local images:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadImages();
  }, []);

  return { loading, error };
};
