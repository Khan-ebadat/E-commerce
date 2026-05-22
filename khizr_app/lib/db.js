import { openDB } from 'idb';

const DB_NAME = 'KhizrDB';
const DB_VERSION = 1;
const CART_STORE = 'cart';

// This function sets up the database and object store
export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      // A professional app upgrades the DB, it doesn't just create it
      if (oldVersion < 1) {
        // Create a store for the shopping cart
        db.createObjectStore(CART_STORE, { keyPath: 'id' });
      }
    },
  });
}

// Function to add a product to the cart
export async function addProductToCart(product) {
  const db = await getDB();
  const tx = db.transaction(CART_STORE, 'readwrite');
  const store = tx.objectStore(CART_STORE);
  await store.put(product);
  await tx.done;
  console.log('Product added to cart:', product.id);
}

// Function to get all products in the cart
export async function getCart() {
  const db = await getDB();
  return db.getAll(CART_STORE);
}

// Best Practice: Don't store sensitive data like payment info or tokens
// in IndexedDB. Only store non-sensitive data needed for offline use.