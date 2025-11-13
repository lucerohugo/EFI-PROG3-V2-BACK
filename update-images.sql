-- Actualizar habitaciones con imágenes según su tipo
UPDATE Habitaciones 
SET url_imagen = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&h=400&fit=crop'
WHERE tipo = 'individual' AND (url_imagen IS NULL OR url_imagen = '');

UPDATE Habitaciones 
SET url_imagen = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=500&h=400&fit=crop'
WHERE tipo = 'doble' AND (url_imagen IS NULL OR url_imagen = '');

UPDATE Habitaciones 
SET url_imagen = 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500&h=400&fit=crop'
WHERE tipo = 'matrimonial' AND (url_imagen IS NULL OR url_imagen = '');

UPDATE Habitaciones 
SET url_imagen = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&h=400&fit=crop'
WHERE tipo = 'suite' AND (url_imagen IS NULL OR url_imagen = '');
