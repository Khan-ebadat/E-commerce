async function placeOrderOffline(orderData) {
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    try {
      const swRegistration = await navigator.serviceWorker.ready;
      await swRegistration.sync.register('send-offline-order');
      // Best Practice: Store the order data in IndexedDB
      await addOrderToIndexedDB(orderData); 
      console.log('Order registered for background sync!');
    } catch (error) {
      // If sync fails, fall back to a manual approach
      console.error('Background sync failed, using fallback.', error);
      alert('Order will be sent when you are back online.');
    }
  } else {
    // Fallback for browsers that don't support the API
    alert('Order can only be placed online.');
  }
}
