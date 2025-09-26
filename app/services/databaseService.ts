import * as SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase({ name: 'families.db', location: 'default' });

export function initDB() {
  db.transaction((tx: any) => {
    tx.executeSql(
      'CREATE TABLE IF NOT EXISTS families (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, phone TEXT, latitude REAL, longitude REAL);'
    );
  });
}

export function addFamily(name: string, phone: string, latitude: number = 0, longitude: number = 0) {
  db.transaction((tx: any) => {
    tx.executeSql(
      'INSERT INTO families (name, phone, latitude, longitude) VALUES (?, ?, ?, ?);',
      [name, phone, latitude, longitude]
    );
  });
}

export function getFamilies(callback: (results: any) => void) {
  db.transaction((tx: any) => {
    tx.executeSql('SELECT * FROM families;', [], (_tx: any, results: any) => {
      callback(results.rows.raw());
    });
  });
}

export function deleteFamily(id: number) {
  db.transaction((tx: any) => {
    tx.executeSql('DELETE FROM families WHERE id=?;', [id]);
  });
}