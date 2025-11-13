const { Habitacion } = require('./models');

const imagesByType = {
  individual: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&h=400&fit=crop',
  doble: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=500&h=400&fit=crop',
  matrimonial: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500&h=400&fit=crop',
  suite: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&h=400&fit=crop'
};

(async () => {
  try {
    const rooms = await Habitacion.findAll();
    let updated = 0;
    
    for (const room of rooms) {
      if (!room.url_imagen) {
        await room.update({ 
          url_imagen: imagesByType[room.tipo] || imagesByType['individual']
        });
        console.log(`✓ Habitación ${room.numero_habitacion} (${room.tipo}) actualizada`);
        updated++;
      }
    }
    
    if (updated === 0) {
      console.log('Todas las habitaciones ya tienen imágenes');
    } else {
      console.log(`\n✓ ${updated} habitaciones actualizadas exitosamente`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
})();
