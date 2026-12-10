import {normalize, vehicleKey} from './vehicle-key';

describe('vehicleKey', () => {
  it('ignore accents, casse et ponctuation', () => {
    expect(normalize('Série 3')).toBe('serie3');
    expect(vehicleKey('Škoda', 'Octavia')).toBe(vehicleKey('SKODA', 'OCTAVIA'));
    expect(vehicleKey('Volkswagen', 'ID.3')).toBe('volkswagen|id3');
  });
  it('applique les alias de marque', () => {
    expect(vehicleKey('Mercedes-Benz', 'Classe A')).toBe(vehicleKey('MERCEDES', 'CLASSE A'));
  });
});
