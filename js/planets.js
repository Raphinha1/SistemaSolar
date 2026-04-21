export const SUN_CONFIG = {
  name: 'Sol',
  radius: 6,
  color: 0xFDB813,
  glowColor: 0xFF6600,
  description: 'El Sol es la estrella en el centro de nuestro sistema solar. Contiene el 99.86% de toda la masa del sistema solar. Temperatura superficial: ~5,778 K.',
  funFact: 'El Sol es tan grande que aproximadamente 1.3 millones de Tierras podrían caber dentro de él.',
};

export const BASIC_PLANETS = [
  {
    name: 'Mercurio',
    radius: 0.8,
    orbitRadius: 12,
    orbitSpeed: 1.607,
    rotationSpeed: 0.003,
    color: 0x9E9E9E,
    axialTilt: 0.034,
    info: {
      diameter: '4,879 km',
      mass: '3.3 × 10²³ kg',
      distanceFromSun: '57.9 millones de km',
      orbitalPeriod: '88 días terrestres',
      moons: 0,
      description: 'El planeta más pequeño y más cercano al Sol. Tiene variaciones extremas de temperatura de -180°C a 430°C.',
    },
  },
  {
    name: 'Venus',
    radius: 1.4,
    orbitRadius: 18,
    orbitSpeed: 1.174,
    rotationSpeed: -0.001,
    color: 0xE8C47A,
    axialTilt: 177.4,
    hasAtmosphere: true,
    info: {
      diameter: '12,104 km',
      mass: '4.87 × 10²⁴ kg',
      distanceFromSun: '108.2 millones de km',
      orbitalPeriod: '225 días terrestres',
      moons: 0,
      description: 'Similar en tamaño a la Tierra pero con una atmósfera aplastante y la superficie más caliente (promedio 465°C).',
    },
  },
  {
    name: 'Tierra',
    radius: 1.5,
    orbitRadius: 25,
    orbitSpeed: 1.0,
    rotationSpeed: 0.005,
    color: 0x2E86AB,
    axialTilt: 23.4,
    hasAtmosphere: true,
    moonData: [
      { 
        name: 'Luna', radius: 0.35, orbitRadius: 2.5, orbitSpeed: 3.5, rotationSpeed: 0.005, color: 0xcccccc, texture: 'Luna',
        info: {
          diameter: '3,474 km',
          mass: '7.34 × 10²² kg',
          orbitalPeriod: '27.3 días',
          description: 'El único satélite natural de la Tierra. Regula nuestras mareas y es el único cuerpo celeste visitado por humanos.'
        }
      }
    ],
    info: {
      diameter: '12,742 km',
      mass: '5.97 × 10²⁴ kg',
      distanceFromSun: '149.6 millones de km',
      orbitalPeriod: '365.25 días terrestres',
      moons: 1,
      description: 'Nuestro hogar. El único planeta conocido que alberga vida, con agua líquida en su superficie.',
    },
  },
  {
    name: 'Marte',
    radius: 1.1,
    orbitRadius: 33,
    orbitSpeed: 0.802,
    rotationSpeed: 0.0048,
    color: 0xC1440E,
    axialTilt: 25.2,
    info: {
      diameter: '6,779 km',
      mass: '6.39 × 10²³ kg',
      distanceFromSun: '227.9 millones de km',
      orbitalPeriod: '687 días terrestres',
      moons: 2,
      description: 'El Planeta Rojo. Hogar del Olimpo Mons, el volcán más alto del sistema solar.',
    },
  },
];

export const ADVANCED_PLANETS = [
  {
    name: 'Mercurio',
    radius: 0.7,
    orbitRadius: 10,
    orbitSpeed: 1.607,
    rotationSpeed: 0.003,
    color: 0xB5B5B5,
    axialTilt: 0.034,
    orbitColor: 0x555566,
    hasBumpMap: true,
    info: {
      diameter: '4,879 km',
      mass: '3.3 × 10²³ kg',
      distanceFromSun: '57.9 millones de km',
      orbitalPeriod: '88 días terrestres',
      surfaceTemp: '-180°C a 430°C',
      moons: 0,
      description: 'El planeta más cercano al Sol con las variaciones de temperatura más extremas. Un año dura solo 88 días terrestres.',
    },
  },
  {
    name: 'Venus',
    radius: 1.2,
    orbitRadius: 16,
    orbitSpeed: 1.174,
    rotationSpeed: -0.001,
    color: 0xE8C47A,
    axialTilt: 177.4,
    orbitColor: 0x665544,
    hasAtmosphere: true,
    atmosphereTexture: 'venus_atmosphere',
    info: {
      diameter: '12,104 km',
      mass: '4.87 × 10²⁴ kg',
      distanceFromSun: '108.2 millones de km',
      orbitalPeriod: '225 días terrestres',
      surfaceTemp: '465°C (promedio)',
      moons: 0,
      description: 'El planeta más caliente a pesar de no ser el más cercano al Sol. Gira al revés y muy lentamente.',
    },
  },
  {
    name: 'Tierra',
    radius: 1.3,
    orbitRadius: 23,
    orbitSpeed: 1.0,
    rotationSpeed: 0.005,
    color: 0x2E86AB,
    axialTilt: 23.4,
    orbitColor: 0x334455,
    hasAtmosphere: true,
    moonData: [
      { 
        name: 'Luna', radius: 0.35, orbitRadius: 2.5, orbitSpeed: 3.5, rotationSpeed: 0.005, color: 0xcccccc, texture: 'Luna',
        info: {
          diameter: '3,474 km',
          mass: '7.34 × 10²² kg',
          orbitalPeriod: '27.3 días',
          description: 'El único satélite natural de la Tierra. Regula nuestras mareas y es el único cuerpo celeste visitado por humanos.'
        }
      }
    ],
    info: {
      diameter: '12,742 km',
      mass: '5.97 × 10²⁴ kg',
      distanceFromSun: '149.6 millones de km',
      orbitalPeriod: '365.25 días',
      surfaceTemp: '-88°C a 58°C',
      moons: 1,
      description: 'La Canica Azul. Único planeta conocido con vida, agua líquida y una magnetosfera protectora.',
    },
  },
  {
    name: 'Marte',
    radius: 0.9,
    orbitRadius: 31,
    orbitSpeed: 0.802,
    rotationSpeed: 0.0048,
    color: 0xC1440E,
    axialTilt: 25.2,
    orbitColor: 0x663322,
    hasBumpMap: true,
    moonData: [
      { 
        name: 'Fobos', radius: 0.12, orbitRadius: 1.5, orbitSpeed: 4.5, rotationSpeed: 0.01, color: 0x888888,
        info: { diameter: '22 km', orbitalPeriod: '7.6 horas', description: 'La luna más grande e interna de Marte. Se acerca lentamente y eventualmente colisionará con el planeta.' }
      },
      { 
        name: 'Deimos', radius: 0.08, orbitRadius: 2.0, orbitSpeed: 3.2, rotationSpeed: 0.01, color: 0x999999,
        info: { diameter: '12 km', orbitalPeriod: '30.3 horas', description: 'La luna más pequeña y externa de Marte, con una forma irregular como un asteroide.' }
      }
    ],
    info: {
      diameter: '6,779 km',
      mass: '6.39 × 10²³ kg',
      distanceFromSun: '227.9 millones de km',
      orbitalPeriod: '687 días terrestres',
      surfaceTemp: '-125°C to 20°C',
      moons: 2,
      description: 'El Planeta Rojo tiene estaciones, casquetes polares, cañones y volcanes extintos. Objetivo de colonización humana.',
    },
  },
  {
    name: 'Júpiter',
    radius: 3.8,
    orbitRadius: 48,
    orbitSpeed: 0.434,
    rotationSpeed: 0.012,
    color: 0xC88B3A,
    axialTilt: 3.1,
    orbitColor: 0x665533,
    moonData: [
      { 
        name: 'Ío', radius: 0.25, orbitRadius: 4.5, orbitSpeed: 5.0, rotationSpeed: 0.01, color: 0xffffaa,
        info: { diameter: '3,643 km', description: 'El objeto volcánicamente más activo del Sistema Solar.' }
      },
      { 
        name: 'Europa', radius: 0.22, orbitRadius: 5.5, orbitSpeed: 4.0, rotationSpeed: 0.01, color: 0xaaaaff,
        info: { diameter: '3,121 km', description: 'Tiene una superficie de hielo lisa que esconde un océano subsuperficial global de agua.' }
      },
      { 
        name: 'Ganímedes', radius: 0.35, orbitRadius: 6.8, orbitSpeed: 3.0, rotationSpeed: 0.01, color: 0xaaaaaa,
        info: { diameter: '5,268 km', description: 'La luna más grande del Sistema Solar (incluso mayor que Mercurio) y la única con campo magnético.' }
      },
      { 
        name: 'Calisto', radius: 0.33, orbitRadius: 8.2, orbitSpeed: 2.2, rotationSpeed: 0.01, color: 0x888888,
        info: { diameter: '4,820 km', description: 'Su superficie antigua y fuertemente craterizada señala que ha estado inactiva geológicamente.' }
      }
    ],
    info: {
      diameter: '139,820 km',
      mass: '1.89 × 10²⁷ kg',
      distanceFromSun: '778.5 millones de km',
      orbitalPeriod: '11.86 años terrestres',
      surfaceTemp: '-108°C (topes de nubes)',
      moons: 95,
      description: 'El planeta más grande: dos veces más masivo que todos los demás combinados. La Gran Mancha Roja es una tormenta de más de 400 años.',
    },
  },
  {
    name: 'Saturno',
    radius: 3.2,
    orbitRadius: 66,
    orbitSpeed: 0.323,
    rotationSpeed: 0.009,
    color: 0xE4D191,
    axialTilt: 26.7,
    orbitColor: 0x776644,
    hasRings: true,
    ringConfig: {
      innerRadius: 4.5,
      outerRadius: 8.0,
      color: 0xC8B070,
    },
    info: {
      diameter: '116,460 km',
      mass: '5.68 × 10²⁶ kg',
      distanceFromSun: '1.43 mil millones de km',
      orbitalPeriod: '29.46 años terrestres',
      surfaceTemp: '-138°C (topes de nubes)',
      moons: 146,
      description: 'Famoso por su espectacular sistema de anillos de hielo y roca. Saturno es menos denso que el agua, ¡flotaría!',
    },
  },
  {
    name: 'Urano',
    radius: 2.1,
    orbitRadius: 83,
    orbitSpeed: 0.228,
    rotationSpeed: -0.006,
    color: 0x7DE8E8,
    axialTilt: 97.8,
    orbitColor: 0x335577,
    info: {
      diameter: '50,724 km',
      mass: '8.68 × 10²⁵ kg',
      distanceFromSun: '2.87 mil millones de km',
      orbitalPeriod: '84 años terrestres',
      surfaceTemp: '-195°C',
      moons: 27,
      description: 'Un gigante de hielo que gira de lado (inclinación 98°), posiblemente por una colisión antigua. Tiene anillos tenues.',
    },
  },
  {
    name: 'Neptuno',
    radius: 2.0,
    orbitRadius: 100,
    orbitSpeed: 0.182,
    rotationSpeed: 0.007,
    color: 0x3F54BA,
    axialTilt: 28.3,
    orbitColor: 0x223366,
    info: {
      diameter: '49,244 km',
      mass: '1.02 × 10²⁶ kg',
      distanceFromSun: '4.5 mil millones de km',
      orbitalPeriod: '165 años terrestres',
      surfaceTemp: '-200°C',
      moons: 16,
      description: 'El planeta con los vientos más fuertes, con tormentas de hasta 2,100 km/h. Tarda 165 años terrestres en completar una órbita.',
    },
  },
];

export const TEXTURE_PATHS = {
  Sol:      'assets/textures/sun.jpg',
  Sun:      'assets/textures/sun.jpg',
  Mercurio: 'assets/textures/mercury.jpg',
  Mercury:  'assets/textures/mercury.jpg',
  Venus:    'assets/textures/venus_surface.jpg',
  VenusAtmosphere: 'assets/textures/venus_atmosphere.jpg',
  Tierra:   'assets/textures/earth.jpg',
  Earth:    'assets/textures/earth.jpg',
  Marte:    'assets/textures/mars.jpg',
  Mars:     'assets/textures/mars.jpg',
  Jupiter:  'assets/textures/jupiter.jpg',
  'Júpiter':'assets/textures/jupiter.jpg',
  Saturno:  'assets/textures/saturn.jpg',
  Saturn:   'assets/textures/saturn.jpg',
  SaturnRing: 'assets/textures/saturn_ring.jpg',
  Urano:    'assets/textures/uranus.jpg',
  Uranus:   'assets/textures/uranus.jpg',
  Neptuno:  'assets/textures/neptune.jpg',
  Neptune:  'assets/textures/neptune.jpg',
  Moon:     'assets/textures/moon.jpg',
  Luna:     'assets/textures/moon.jpg',
  Stars:    'assets/textures/stars.jpg'
};
