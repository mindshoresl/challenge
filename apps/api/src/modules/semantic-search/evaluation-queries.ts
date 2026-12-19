/** Evaluation set of the search. A query passes with 3 relevant images among the first 5. */
export const QUERIES = [
  { query: 'atardeceres en Marte', expected: 'puestas de sol marcianas' },
  { query: 'huellas de astronautas en la Luna', expected: 'suelo lunar con pisadas' },
  { query: 'nebulosas de colores', expected: 'nebulosas' },
  { query: 'galaxias en espiral', expected: 'galaxias espirales' },
  { query: 'los anillos de Saturno', expected: 'Saturno y sus anillos' },
  { query: 'la gran mancha roja de Júpiter', expected: 'Júpiter' },
  { query: 'auroras vistas desde el espacio', expected: 'auroras' },
  { query: 'huracanes sobre el océano', expected: 'huracanes desde órbita' },
  { query: 'ciudades iluminadas de noche', expected: 'la Tierra de noche' },
  { query: 'astronautas en una caminata espacial', expected: 'actividad extravehicular' },
  { query: 'cohetes despegando', expected: 'lanzamientos' },
  { query: 'dunas de arena en otro planeta', expected: 'dunas marcianas' },
  { query: 'erupciones en el Sol', expected: 'llamaradas y manchas solares' },
  { query: 'un robot explorando un desierto rojo', expected: 'rovers en Marte' },
  { query: 'ingenieros construyendo una nave', expected: 'salas limpias y montaje' },
];

export const ABSURD_QUERIES = [
  'receta de empanadas de carne',
  'resultados del fútbol de ayer',
  'asdfgh qwerty zxcv',
];
