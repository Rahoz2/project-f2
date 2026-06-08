export async function enableMocking() {
  if (import.meta.env.MODE === 'test') {
    return;
  }

  const { worker } = await import('@/lib/mock/browser');

  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
}
