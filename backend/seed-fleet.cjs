const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const brands = [
  { name: 'Mercedes-Benz', country: 'Allemagne' },
  { name: 'BMW', country: 'Allemagne' },
  { name: 'Land Rover', country: 'Royaume-Uni' },
  { name: 'Toyota', country: 'Japon' },
  { name: 'Audi', country: 'Allemagne' },
  { name: 'Lexus', country: 'Japon' },
];

const models = [
  { name: 'G 63', brand: 'Mercedes-Benz', category: 'SUV', year_start: 2018, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'Classe S', brand: 'Mercedes-Benz', category: 'Berline de luxe', year_start: 2020, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'GLS', brand: 'Mercedes-Benz', category: 'SUV', year_start: 2019, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'X7', brand: 'BMW', category: 'SUV', year_start: 2018, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'X5', brand: 'BMW', category: 'SUV', year_start: 2018, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'Velar', brand: 'Land Rover', category: 'SUV coupé', year_start: 2017, default_fuel_type: 'Diesel', default_transmission: 'Automatique' },
  { name: 'Land Cruiser 300', brand: 'Toyota', category: '4x4', year_start: 2021, default_fuel_type: 'Diesel', default_transmission: 'Automatique' },
  { name: 'Q8', brand: 'Audi', category: 'SUV coupé', year_start: 2018, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
  { name: 'LX 600', brand: 'Lexus', category: 'SUV', year_start: 2021, default_fuel_type: 'Essence', default_transmission: 'Automatique' },
];

const cars = [
  {
    name: 'Mercedes-AMG G 63', brand: 'Mercedes-Benz', model: 'G 63', year: 2024,
    description: "Icône tout-terrain de luxe, le Mercedes-AMG G 63 associe une silhouette inimitable à un V8 biturbo et un habitacle premium. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 577, seats: 5,
    price_per_day: 350000, available: true, image: 'mercedes-amg-g63.jpg',
    features: ['Climatisation', 'GPS Intégré', 'Caméra 360', 'Sièges cuir', 'Toit ouvrant'],
  },
  {
    name: 'BMW X7 xDrive40i', brand: 'BMW', model: 'X7', year: 2023,
    description: "SUV grand luxe 7 places, le BMW X7 xDrive40i offre confort, espace et technologie de pointe. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 375, seats: 7,
    price_per_day: 280000, available: true, image: 'bmw-x7.jpg',
    features: ['Climatisation 4 zones', 'GPS', 'Toit panoramique', 'Sièges électriques', 'CarPlay'],
  },
  {
    name: 'Range Rover Velar', brand: 'Land Rover', model: 'Velar', year: 2022,
    description: "SUV coupé raffiné, le Range Rover Velar allie design minimaliste et capacités tout-terrain. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Diesel', horsepower: 296, seats: 5,
    price_per_day: 220000, available: true, image: 'range-rover-velar.jpg',
    features: ['Climatisation', 'GPS', 'Suspension pneumatique', 'Audio Meridian', 'Vitres teintées'],
  },
  {
    name: 'Toyota Land Cruiser 300', brand: 'Toyota', model: 'Land Cruiser 300', year: 2022,
    description: "4x4 premium emblématique, le Land Cruiser 300 offre robustesse et luxe pour toutes les aventures. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Diesel', horsepower: 304, seats: 7,
    price_per_day: 250000, available: true, image: 'toyota-landcruiser-300.jpg',
    features: ['Climatisation 4 zones', 'GPS', 'Caméra 360', 'Sièges cuir', 'Crochet de remorquage'],
  },
  {
    name: 'Audi Q8', brand: 'Audi', model: 'Q8', year: 2024,
    description: "SUV coupé premium, l'Audi Q8 marie sportivité, technologie et élégance. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 335, seats: 5,
    price_per_day: 260000, available: true, image: 'audi-q8.jpg',
    features: ['Climatisation', 'GPS', 'Virtual Cockpit', 'Toit panoramique', 'CarPlay'],
  },
  {
    name: 'Mercedes-Benz Classe S', brand: 'Mercedes-Benz', model: 'Classe S', year: 2023,
    description: "Berline de prestige, la Classe S incarne le luxe automobile et le confort absolu. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 429, seats: 5,
    price_per_day: 400000, available: true, image: 'mercedes-s-class.jpg',
    features: ['Climatisation 4 zones', 'GPS', 'Burmester 4D', 'Sièges massants', 'Conduite assistée'],
  },
  {
    name: 'Lexus LX 600', brand: 'Lexus', model: 'LX 600', year: 2024,
    description: "SUV grand luxe, le Lexus LX 600 combine raffinement et capacités tout-terrain. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 409, seats: 7,
    price_per_day: 380000, available: true, image: 'lexus-lx600.jpg',
    features: ['Climatisation 4 zones', 'GPS', 'Mark Levinson', 'Sièges cuir', 'Caméra 360'],
  },
  {
    name: 'BMW X5', brand: 'BMW', model: 'X5', year: 2024,
    description: "SUV sportif et polyvalent, le BMW X5 offre dynamisme et confort au quotidien. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 375, seats: 5,
    price_per_day: 230000, available: true, image: 'bmw-x5.jpg',
    features: ['Climatisation', 'GPS', 'Toit panoramique', 'Sièges sport', 'CarPlay'],
  },
  {
    name: 'Mercedes-Benz GLS', brand: 'Mercedes-Benz', model: 'GLS', year: 2024,
    description: "SUV grand luxe 7 places, le Mercedes-Benz GLS allie espace, confort et technologie. Flotte de démonstration portfolio.",
    transmission: 'Automatique', fuel_type: 'Essence', horsepower: 375, seats: 7,
    price_per_day: 320000, available: true, image: 'mercedes-gls.jpg',
    features: ['Climatisation 5 zones', 'GPS', 'Burmester', 'Sièges électriques', 'Toit panoramique'],
  },
];

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  });

  // Brands
  const brandIdByName = {};
  for (const b of brands) {
    const [rows] = await conn.query('SELECT id FROM brands WHERE name = ?', [b.name]);
    if (rows.length) {
      brandIdByName[b.name] = rows[0].id;
      console.log('brand exists:', b.name, rows[0].id);
    } else {
      const [res] = await conn.query('INSERT INTO brands (name, country) VALUES (?, ?)', [b.name, b.country]);
      brandIdByName[b.name] = res.insertId;
      console.log('brand created:', b.name, res.insertId);
    }
  }

  // Models
  const modelIdByKey = {};
  for (const m of models) {
    const bid = brandIdByName[m.brand];
    const [rows] = await conn.query('SELECT id FROM models WHERE name = ? AND brand_id = ?', [m.name, bid]);
    if (rows.length) {
      modelIdByKey[m.brand + '|' + m.name] = rows[0].id;
      console.log('model exists:', m.brand, m.name, rows[0].id);
    } else {
      const [res] = await conn.query(
        'INSERT INTO models (name, brand_id, category, year_start, default_fuel_type, default_transmission) VALUES (?, ?, ?, ?, ?, ?)',
        [m.name, bid, m.category, m.year_start, m.default_fuel_type, m.default_transmission]
      );
      modelIdByKey[m.brand + '|' + m.name] = res.insertId;
      console.log('model created:', m.brand, m.name, res.insertId);
    }
  }

  // Cars
  for (const c of cars) {
    const [existing] = await conn.query('SELECT id FROM cars WHERE name = ?', [c.name]);
    let carId;
    if (existing.length) {
      carId = existing[0].id;
      console.log('car exists:', c.name, carId);
    } else {
      const bid = brandIdByName[c.brand];
      const mid = modelIdByKey[c.brand + '|' + c.model];
      const [res] = await conn.query(
        `INSERT INTO cars (name, brand, brand_id, model, model_id, year, description, transmission, fuel_type, horsepower, seats, price_per_day, available, image_url, features)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.name, c.brand, bid, c.model, mid, c.year, c.description, c.transmission, c.fuel_type, c.horsepower, c.seats, c.price_per_day, c.available ? 1 : 0, '/uploads/cars/' + c.image, JSON.stringify(c.features)]
      );
      carId = res.insertId;
      console.log('car created:', c.name, carId);
    }

    // Photo (idempotent by file_path)
    const filePath = '/uploads/cars/' + c.image;
    const [prows] = await conn.query('SELECT id FROM car_photos WHERE car_id = ? AND file_path = ?', [carId, filePath]);
    if (!prows.length) {
      await conn.query(
        'INSERT INTO car_photos (car_id, file_path, is_primary, display_order) VALUES (?, ?, 1, 0)',
        [carId, filePath]
      );
      console.log('photo created for car', carId, filePath);
    } else {
      console.log('photo exists for car', carId, filePath);
    }
  }

  console.log('SEED_DONE');
  await conn.end();
})().catch(e => { console.error('SEED_FAILED:', e.message); process.exit(1); });
